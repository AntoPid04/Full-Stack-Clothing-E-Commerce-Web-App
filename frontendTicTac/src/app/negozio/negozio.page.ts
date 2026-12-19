import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar,IonButton, IonButtons, IonMenuButton, IonIcon} from '@ionic/angular/standalone';
import * as L from 'leaflet';

@Component({
  selector: 'app-negozio',
  templateUrl: './negozio.page.html',
  styleUrls: ['./negozio.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,IonButton, IonButtons, IonMenuButton, IonIcon]
})
export class NegozioPage implements OnInit, OnDestroy {
  map!: L.Map;
  private storeLat = 38.088808; 
  private storeLng = 13.345379;

  constructor() { }

  ngOnInit() {
    this.fixMarkerIcons();
  }
  ionViewDidEnter() {
    this.initMap();
  }

  private fixMarkerIcons() {
    const iconRetinaUrl = 'assets/icon/marker-icon-2x-copia.png';
    const iconUrl = 'assets/icon/marker-icon-copia.png';
    const shadowUrl = 'assets/icon/marker-shadow-copia.png';
    
    const iconDefault = L.icon({
      iconRetinaUrl,
      iconUrl,
      shadowUrl,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      tooltipAnchor: [16, -28],
      shadowSize: [41, 41]
    });
    
    L.Marker.prototype.options.icon = iconDefault;
  }

  private initMap() {
    if (this.map) {
      this.map.remove();
    }

    this.map = L.map('mapId').setView([this.storeLat, this.storeLng], 16);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    const popupContent = `
      <div style="font-family: sans-serif; text-align: center;">
        <h5 style="margin: 0 0 5px 0; color: #3880ff;">Tic Tac L'Ora della Moda</h5>
        <p style="margin: 0; font-size: 13px;">Palermo</p>
      </div>
    `;

    L.marker([this.storeLat, this.storeLng])
      .addTo(this.map)
      .bindPopup(popupContent)
      .openPopup(); 
    
    setTimeout(() => {
      this.map.invalidateSize();
    }, 200);
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }
}
