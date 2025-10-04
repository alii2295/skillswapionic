import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  collection, 
  addDoc,
  doc,
  getDoc,
  docData,
  collectionData,
  query,
  where,
  orderBy,
  updateDoc,
  writeBatch
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Exchange } from '../models/exchange.model';

@Injectable({
  providedIn: 'root'
})
export class ExchangeService {
  private firestore = inject(Firestore);

  // Générer un code QR unique
  private generateQRCode(): string {
    return 'SKILL-' + Math.random().toString(36).substring(2, 15) + 
           Date.now().toString(36);
  }

  // Créer une demande d'échange
  async requestExchange(
    skillId: string,
    skillTitle: string,
    providerId: string,
    providerName: string,
    requesterId: string,
    requesterName: string,
    points: number
  ) {
    const qrCode = this.generateQRCode();
    
    const exchange: Exchange = {
      skillId: skillId,
      skillTitle: skillTitle,
      requesterId: requesterId,
      requesterName: requesterName,
      providerId: providerId,
      providerName: providerName,
      status: 'pending',
      pointsAmount: points,
      qrCode: qrCode,
      validated: false,
      createdAt: new Date()
    };

    const exchangesCollection = collection(this.firestore, 'exchanges');
    return addDoc(exchangesCollection, exchange);
  }

  // Accepter une demande
  acceptExchange(exchangeId: string) {
    const exchangeRef = doc(this.firestore, `exchanges/${exchangeId}`);
    return updateDoc(exchangeRef, { status: 'accepted' });
  }

  // Refuser une demande
  rejectExchange(exchangeId: string) {
    const exchangeRef = doc(this.firestore, `exchanges/${exchangeId}`);
    return updateDoc(exchangeRef, { status: 'rejected' });
  }

  // Valider l'échange (après scan QR) et transférer les points
  async validateExchange(exchangeId: string, exchange: Exchange) {
    const batch = writeBatch(this.firestore);

    // 1. Marquer l'échange comme complété
    const exchangeRef = doc(this.firestore, `exchanges/${exchangeId}`);
    batch.update(exchangeRef, {
      status: 'completed',
      validated: true
    });

    // 2. Récupérer les soldes actuels
    const requesterRef = doc(this.firestore, `users/${exchange.requesterId}`);
    const providerRef = doc(this.firestore, `users/${exchange.providerId}`);

    const requesterDoc = await getDoc(requesterRef);
    const providerDoc = await getDoc(providerRef);

    const requesterBalance = requesterDoc.data()?.['pointsBalance'] || 0;
    const providerBalance = providerDoc.data()?.['pointsBalance'] || 0;

    // 3. Mettre à jour les points
    batch.update(requesterRef, {
      pointsBalance: requesterBalance - exchange.pointsAmount
    });

    batch.update(providerRef, {
      pointsBalance: providerBalance + exchange.pointsAmount
    });

    // 4. Exécuter toutes les opérations
    return batch.commit();
  }

  // Obtenir mes demandes reçues (je suis le provider)
  getReceivedRequests(userId: string): Observable<Exchange[]> {
    const exchangesCollection = collection(this.firestore, 'exchanges');
    const q = query(
      exchangesCollection,
      where('providerId', '==', userId),
      where('status', 'in', ['pending', 'accepted']),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Exchange[]>;
  }

  // Obtenir mes demandes envoyées (je suis le requester)
  getSentRequests(userId: string): Observable<Exchange[]> {
    const exchangesCollection = collection(this.firestore, 'exchanges');
    const q = query(
      exchangesCollection,
      where('requesterId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Exchange[]>;
  }

  // Obtenir un échange par ID
  getExchange(id: string): Observable<Exchange> {
    const exchangeRef = doc(this.firestore, `exchanges/${id}`);
    return docData(exchangeRef, { idField: 'id' }) as Observable<Exchange>;
  }

  // Obtenir l'historique des échanges complétés
  getCompletedExchanges(userId: string): Observable<Exchange[]> {
    const exchangesCollection = collection(this.firestore, 'exchanges');
    const q = query(
      exchangesCollection,
      where('status', '==', 'completed'),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Exchange[]>;
  }
}