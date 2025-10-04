import { Injectable, inject } from '@angular/core';
import { 
  Auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  user,
  User as FirebaseUser
} from '@angular/fire/auth';
import { 
  Firestore, 
  doc, 
  setDoc, 
  docData 
} from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  user$ = user(this.auth);

  // Inscription
  async register(email: string, password: string, displayName: string) {
    try {
      const credential = await createUserWithEmailAndPassword(this.auth, email, password);
      
      // Créer le profil utilisateur dans Firestore
      const userDoc: User = {
        uid: credential.user.uid,
        email: email,
        displayName: displayName,
        photoURL: '',
        location: '',
        pointsBalance: 100,
        createdAt: new Date()
      };

      const userRef = doc(this.firestore, `users/${credential.user.uid}`);
      await setDoc(userRef, userDoc);
      
      return credential;
    } catch (error) {
      console.error('Erreur inscription:', error);
      throw error;
    }
  }

  // Connexion
  async login(email: string, password: string) {
    try {
      return await signInWithEmailAndPassword(this.auth, email, password);
    } catch (error) {
      console.error('Erreur connexion:', error);
      throw error;
    }
  }

  // Déconnexion
  async logout() {
    await signOut(this.auth);
    this.router.navigate(['/login']);
  }

  // Obtenir l'utilisateur actuel
  getCurrentUser(): FirebaseUser | null {
    return this.auth.currentUser;
  }

  // Obtenir les données utilisateur depuis Firestore
  getUserData(uid: string): Observable<User> {
    const userRef = doc(this.firestore, `users/${uid}`);
    return docData(userRef, { idField: 'uid' }) as Observable<User>;
  }
}