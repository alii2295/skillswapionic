import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent, 
  IonCard, 
  IonCardContent, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonButton,
  AlertController,
  LoadingController
} from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton
  ]
})
export class RegisterPage {
  private authService = inject(AuthService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private loadingCtrl = inject(LoadingController);

  displayName: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';

  async register() {
    if (!this.displayName || !this.email || !this.password || !this.confirmPassword) {
      this.showAlert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showAlert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    if (this.password.length < 6) {
      this.showAlert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Création du compte...'
    });
    await loading.present();

    try {
      await this.authService.register(this.email, this.password, this.displayName);
      await loading.dismiss();
      
      const alert = await this.alertCtrl.create({
        header: 'Bienvenue ! 🎉',
        message: 'Votre compte a été créé avec succès. Vous avez reçu 100 points gratuits !',
        buttons: ['OK']
      });
      await alert.present();
      
      this.router.navigate(['/tabs/home']);
    } catch (error: any) {
      await loading.dismiss();
      this.showAlert('Erreur', this.getErrorMessage(error.code));
    }
  }

  private getErrorMessage(code: string): string {
    switch (code) {
      case 'auth/email-already-in-use':
        return 'Cet email est déjà utilisé';
      case 'auth/invalid-email':
        return 'Email invalide';
      case 'auth/weak-password':
        return 'Mot de passe trop faible';
      default:
        return 'Erreur lors de la création du compte';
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