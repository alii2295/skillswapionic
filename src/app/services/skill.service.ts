import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  collection, 
  addDoc,
  doc,
  docData,
  collectionData,
  query,
  where,
  orderBy,
  updateDoc,
  QueryConstraint
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Skill } from '../models/skill.model';

@Injectable({
  providedIn: 'root'
})
export class SkillService {
  private firestore = inject(Firestore);

  // Créer une compétence
  createSkill(skill: Skill) {
    const skillsCollection = collection(this.firestore, 'skills');
    return addDoc(skillsCollection, {
      ...skill,
      status: 'active',
      createdAt: new Date()
    });
  }

  // Obtenir toutes les compétences actives
  getSkills(): Observable<Skill[]> {
    const skillsCollection = collection(this.firestore, 'skills');
    const q = query(
      skillsCollection,
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Skill[]>;
  }

  // Obtenir une compétence par ID
  getSkill(id: string): Observable<Skill> {
    const skillRef = doc(this.firestore, `skills/${id}`);
    return docData(skillRef, { idField: 'id' }) as Observable<Skill>;
  }

  // Obtenir mes compétences
  getMySkills(userId: string): Observable<Skill[]> {
    const skillsCollection = collection(this.firestore, 'skills');
    const q = query(
      skillsCollection,
      where('userId', '==', userId)
    );
    return collectionData(q, { idField: 'id' }) as Observable<Skill[]>;
  }

  // Filtrer par catégorie
  getSkillsByCategory(category: string): Observable<Skill[]> {
    const skillsCollection = collection(this.firestore, 'skills');
    const q = query(
      skillsCollection,
      where('category', '==', category),
      where('status', '==', 'active')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Skill[]>;
  }

  // Supprimer une compétence (soft delete)
  deleteSkill(id: string) {
    const skillRef = doc(this.firestore, `skills/${id}`);
    return updateDoc(skillRef, { status: 'inactive' });
  }

  // Mettre à jour une compétence
  updateSkill(id: string, data: Partial<Skill>) {
    const skillRef = doc(this.firestore, `skills/${id}`);
    return updateDoc(skillRef, { ...data });
  }
}