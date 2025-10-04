import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonIcon,
  IonNote,
  AlertController,
  LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addCircle } from 'ionicons/icons';
import { SkillService } from '../../services/skill.service';
import { AuthService } from '../../services/auth.service';
import { Skill } from '../../models/skill.model';

@Component({
  selector: 'app-add-skill',
  templateUrl: './add-skill.page.html',
  styleUrls: ['./add-skill.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonIcon,
    IonNote
  ]
})
export class AddSkillPage implements OnInit {
  private skillService = inject(SkillService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private loadingCtrl = inject(LoadingController);

  skill: Partial<Skill> = {
    title: '',
    description: '',
    category: 'tech',
    pointsValue: 50
  };

  categories = [
    { value: 'tech', label: 'Technologie' },
    { value: 'education', label: 'Éducation' },
    { value: 'cooking', label: 'Cuisine' },
    { value: 'sport', label: 'Sport' },
    { value: 'art', label: 'Art' },
    { value: 'other', label: 'Autre' }
  ];

  currentUser: any;

  constructor() {
    addIcons({ addCircle });
  }

  async ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
  }

  async createSkill() {
    // Validation
    if (!this.skill.title || !this.skill.description || !this.skill.pointsValue) {
      this.showAlert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (this.skill.description.length < 20) {
      this.showAlert('Erreur', 'La description doit contenir au moins 20 caractères');
      return;
    }

    if (this.skill.pointsValue < 10 || this.skill.pointsValue > 500) {
      this.showAlert('Erreur', 'Les points doivent être entre 10 et 500');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Création de la compétence...'
    });
    await loading.present();

    try {
      await this.skillService.createSkill({
        ...this.skill,
        userId: this.currentUser.uid,
        status: 'active',
        createdAt: new Date()
      } as Skill);

      await loading.dismiss();

      const alert = await this.alertCtrl.create({
        header: 'Succès ! 🎉',
        message: 'Votre compétence a été publiée avec succès',
        buttons: ['OK']
      });
      await alert.present();

      // Reset form
      this.skill = {
        title: '',
        description: '',
        category: 'tech',
        pointsValue: 50
      };

      this.router.navigate(['/tabs/profile']);
    } catch (error) {
      await loading.dismiss();
      this.showAlert('Erreur', 'Impossible de créer la compétence');
    }
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }
}