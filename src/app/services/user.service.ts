import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  doc, 
  docData, 
  updateDoc 
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private firestore = inject(Firestore);

  // Obtenir un utilisateur par ID
  getUser(uid: string): Observable<User> {
    const userRef = doc(this.firestore, `users/${uid}`);
    return docData(userRef, { idField: 'uid' }) as Observable<User>;
  }

  // Mettre à jour le profil
  updateProfile(uid: string, data: Partial<User>) {
    const userRef = doc(this.firestore, `users/${uid}`);
    return updateDoc(userRef, { ...data });
  }

  // Mettre à jour les points
  updatePoints(uid: string, points: number) {
    const userRef = doc(this.firestore, `users/${uid}`);
    return updateDoc(userRef, { pointsBalance: points });
  }
}