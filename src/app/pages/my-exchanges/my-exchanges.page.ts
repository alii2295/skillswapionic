import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { 
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonBadge,
  IonButton,
  IonIcon,
  IonNote,
  AlertController,
  LoadingController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  checkmarkCircle, 
  closeCircle, 
  qrCode, 
  timeOutline,
  sadOutline 
} from 'ionicons/icons';
import { Observable } from 'rxjs';
import { ExchangeService } from '../../services/exchange.service';
import { AuthService } from '../../services/auth.service';
import { Exchange } from '../../models/exchange.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-my-exchanges',
  templateUrl: './my-exchanges.page.html',
  styleUrls: ['./my-exchanges.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule, // ✅ Ajouter FormsModule
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonBadge,
    IonButton,
    IonIcon,
    IonNote
  ]
})
export class MyExchangesPage implements OnInit {
  private exchangeService = inject(ExchangeService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private loadingCtrl = inject(LoadingController);

  receivedRequests$ !: Observable<Exchange[]>;
  sentRequests$ !: Observable<Exchange[]>;
  
  receivedRequests: Exchange[] = [];
  sentRequests: Exchange[] = [];
  
  currentUser: any;
  selectedSegment: 'received' | 'sent' = 'received';

  constructor() {
    addIcons({ 
      checkmarkCircle, 
      closeCircle, 
      qrCode, 
      timeOutline,
      sadOutline 
    });
  }

  async ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    
    if (this.currentUser) {
      this.receivedRequests$ = this.exchangeService.getReceivedRequests(this.currentUser.uid);
      this.sentRequests$ = this.exchangeService.getSentRequests(this.currentUser.uid);

      this.receivedRequests$.subscribe(requests => {
        this.receivedRequests = requests;
      });

      this.sentRequests$.subscribe(requests => {
        this.sentRequests = requests;
      });
    }
  }

  async acceptRequest(exchange: Exchange) {
    const alert = await this.alertCtrl.create({
      header: 'Accepter la demande',
      message: `Accepter la demande de ${exchange.requesterName} pour "${exchange.skillTitle}" ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Accepter',
          handler: async () => {
            const loading = await this.loadingCtrl.create({
              message: 'Acceptation...'
            });
            await loading.present();

            try {
              await this.exchangeService.acceptExchange(exchange.id!);
              await loading.dismiss();
              
              const successAlert = await this.alertCtrl.create({
                header: '✅ Accepté !',
                message: 'La demande a été acceptée. Vous pouvez maintenant valider l\'échange via QR code.',
                buttons: ['OK']
              });
              await successAlert.present();
            } catch (error) {
              await loading.dismiss();
              this.showAlert('Erreur', 'Impossible d\'accepter la demande');
            }
          }
        }
      ]
    });

    await alert.present();
  }
  formatDate(value: any): Date {
  // Si c'est un Timestamp Firebase
  if (value?.toDate) return value.toDate();
  // Si c'est déjà un Date
  if (value instanceof Date) return value;
  // Sinon essayer de convertir en Date
  return new Date(value);
}


  async rejectRequest(exchange: Exchange) {
    const alert = await this.alertCtrl.create({
      header: 'Refuser la demande',
      message: `Êtes-vous sûr de vouloir refuser cette demande ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Refuser',
          role: 'destructive',
          handler: async () => {
            const loading = await this.loadingCtrl.create({
              message: 'Refus...'
            });
            await loading.present();

            try {
              await this.exchangeService.rejectExchange(exchange.id!);
              await loading.dismiss();
              
              const successAlert = await this.alertCtrl.create({
                header: 'Refusé',
                message: 'La demande a été refusée.',
                buttons: ['OK']
              });
              await successAlert.present();
            } catch (error) {
              await loading.dismiss();
              this.showAlert('Erreur', 'Impossible de refuser la demande');
            }
          }
        }
      ]
    });

    await alert.present();
  }

  openQRScanner(exchange: Exchange) {
    this.router.navigate(['/validate-qr', exchange.id]);
  }

  segmentChanged(event: any) {
    this.selectedSegment = event.detail.value;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'accepted':
        return 'primary';
      case 'completed':
        return 'success';
      case 'rejected':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'accepted':
        return 'Accepté';
      case 'completed':
        return 'Terminé';
      case 'rejected':
        return 'Refusé';
      default:
        return status;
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