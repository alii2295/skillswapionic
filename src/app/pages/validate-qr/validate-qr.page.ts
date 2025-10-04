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
  IonCardContent,
  IonButton,
  IonIcon,
  AlertController,
  LoadingController
} from '@ionic/angular/standalone';
import { QRCodeComponent } from 'angularx-qrcode';
import { addIcons } from 'ionicons';
import { scan, qrCode } from 'ionicons/icons';
import { ExchangeService } from '../../services/exchange.service';
import { Exchange } from '../../models/exchange.model';

@Component({
  selector: 'app-validate-qr',
  templateUrl: './validate-qr.page.html',
  styleUrls: ['./validate-qr.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    QRCodeComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonIcon
  ]
})
export class ValidateQrPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private exchangeService = inject(ExchangeService);
  private alertCtrl = inject(AlertController);
  private loadingCtrl = inject(LoadingController);

  exchangeId !: string;
  exchange !: Exchange;
  qrCodeData: string = '';
  scannedCode: string = '';

  constructor() {
    addIcons({ scan, qrCode });
  }

  ngOnInit() {
    this.exchangeId = this.route.snapshot.paramMap.get('id')!;
    
    this.exchangeService.getExchange(this.exchangeId).subscribe(exchange => {
      this.exchange = exchange;
      this.qrCodeData = exchange.qrCode;
    });
  }

  async simulateScan() {
    const alert = await this.alertCtrl.create({
      header: 'Scanner QR Code',
      message: 'Entrez le code QR de l\'autre personne (pour simulation)',
      inputs: [
        {
          name: 'code',
          type: 'text',
          placeholder: 'Code QR'
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Valider',
          handler: async (data) => {
            if (data.code === this.exchange.qrCode) {
              await this.validateExchange();
            } else {
              this.showAlert('Erreur', '❌ QR Code invalide');
            }
          }
        }
      ]
    });

    await alert.present();
  }

  private async validateExchange() {
    const loading = await this.loadingCtrl.create({
      message: 'Validation de l\'échange...'
    });
    await loading.present();

    try {
      await this.exchangeService.validateExchange(this.exchangeId, this.exchange);
      await loading.dismiss();

      const successAlert = await this.alertCtrl.create({
        header: '✅ Échange validé !',
        message: `Les points ont été transférés avec succès.`,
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
      this.showAlert('Erreur', 'Impossible de valider l\'échange');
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