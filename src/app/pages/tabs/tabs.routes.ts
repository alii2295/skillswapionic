import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';


export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'home',
        loadComponent: () => import('../home/home.page').then(m => m.HomePage)
      },
      {
        path: 'add-skill',
        loadComponent: () => import('../add-skill/add-skill.page').then(m => m.AddSkillPage)
      },
      {
        path: 'my-exchanges',
        loadComponent: () => import('../my-exchanges/my-exchanges.page').then(m => m.MyExchangesPage)
      },
      {
        path: 'profile',
        loadComponent: () => import('../profile/profile.page').then(m => m.ProfilePage)
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  }
];