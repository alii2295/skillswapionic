import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonButton, IonBadge, IonItem, IonList } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  search, 
  addCircle, 
  swapHorizontal, 
  person 
} from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  imports: [
    IonTabs,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonLabel,
    IonButton,
    IonBadge,
    IonItem,
    IonList
]
})
export class TabsPage {
  constructor() {
    addIcons({ search, addCircle, swapHorizontal, person });
  }
}