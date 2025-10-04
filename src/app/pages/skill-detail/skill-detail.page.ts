import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonBadge,
  IonChip,
  IonIcon,
  IonLabel,
  IonItem,
  IonAvatar,
  IonButton,
  IonNote,
  AlertController,
  LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cashOutline, swapHorizontal, personCircle } from 'ionicons/icons';
import { SkillService } from '../../services/skill.service';
import { ExchangeService } from '../../services/exchange.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { Skill } from '../../models/skill.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-skill-detail',
  templateUrl: './skill-detail.page.html',
  styleUrls: ['./skill-detail.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonBadge,
    IonChip,
    IonIcon,
    IonLabel,
    IonItem,
    IonAvatar,
    IonButton,
    IonNote
  ]
})
export class SkillDetailPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private skillService = inject(SkillService);
  private exchangeService = inject(ExchangeService);
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private alertCtrl = inject(AlertController);
  private loadingCtrl = inject(LoadingController);

  skillId !: string;
  skill !: Skill;
  provider !: User;
  currentUser !: User;
  canRequest : boolean = true;

  constructor() {
    addIcons({ cashOutline, swapHorizontal, personCircle });
  }

  async ngOnInit() {
    this.skillId = this.route.snapshot.paramMap.get('id')!;
    
    // Récupérer l'utilisateur actuel
    const authUser = this.authService.getCurrentUser();
    if (authUser) {
      this.userService.getUser(authUser.uid).subscribe(user => {
        this.currentUser = user;
      });

      // Récupérer la compétence
      this.skillService.getSkill(this.skillId).subscribe(skill => {
        this.skill = skill;
        
        // Vérifier si c'est ma propre compétence
        if (skill.userId === authUser.uid) {
          this.canRequest = false;
        }
        
        // Récupérer le profil du fournisseur
        this.userService.getUser(skill.userId).subscribe(provider => {
          this.provider = provider;
        });
      });
    }
  }
  formatDate(value: any): Date {
  // Si c'est un Timestamp Firebase
  if (value?.toDate) return value.toDate();
  // Si c'est déjà un Date
  if (value instanceof Date) return value;
  // Sinon essayer de convertir en Date
  return new Date(value);
}


  async requestExchange() {
    // Vérifier le solde
    if (this.currentUser.pointsBalance < this.skill.pointsValue) {
      this.showAlert(
        'Points insuffisants', 
        `Vous avez ${this.currentUser.pointsBalance} points, mais cette compétence coûte ${this.skill.pointsValue} points.`
      );
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Demander cet échange',
      message: `
        <p><strong>${this.skill.title}</strong></p>
        <p>Coût : ${this.skill.pointsValue} points</p>
        <p>Votre solde après : ${this.currentUser.pointsBalance - this.skill.pointsValue} points</p>
      `,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Confirmer',
          handler: async () => {
            await this.sendRequest();
          }
        }
      ]
    });

    await alert.present();
  }

  private async sendRequest() {
    const loading = await this.loadingCtrl.create({
      message: 'Envoi de la demande...'
    });
    await loading.present();

    try {
      await this.exchangeService.requestExchange(
        this.skillId,
        this.skill.title,
        this.skill.userId,
        this.provider.displayName,
        this.currentUser.uid,
        this.currentUser.displayName,
        this.skill.pointsValue
      );

      await loading.dismiss();

      const successAlert = await this.alertCtrl.create({
        header: '✅ Demande envoyée !',
        message: `${this.provider.displayName} va recevoir votre demande. Vous serez notifié de sa réponse.`,
        buttons: [{
          text: 'OK',
          handler: () => {
            this.router.navigate(['/tabs/my-exchanges']);
          }
        }]
      });
      await successAlert.present();

    } catch (error) {
      await loading.dismiss();
      this.showAlert('Erreur', 'Impossible d\'envoyer la demande');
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