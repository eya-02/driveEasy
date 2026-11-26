import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';

interface Vehicle { id: number; marque: string; modele: string; immatriculation: string; statut: string; prixJournalier: number; imageUrl?: string; annee?: number; couleur?: string; carburant?: string; boite?: string; nbPlaces?: number; kilometrage?: number; categorie?: string; }
interface Rental { id: number; clientId: number; vehiculeId: number; dateDebut: string; dateFinPrevue: string; montantTotal: number; penalite?: number; statut: string; }
interface Client { id: number; nom: string; prenom: string; cin: string; email: string; categorieClient: string; telephone?: string; adresse?: string; dateNaissance?: string; numeroPermis?: string; dateExpirationPermis?: string; }
interface Stats { chiffreAffairesMoisCourant: number; locationsEnCours: number; tauxOccupationParc: number; totalLocations: number; }

@Component({ selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule], changeDetection: ChangeDetectionStrategy.Eager,
 template: `
<div class="shell"><aside class="sidebar"><a class="brand" (click)="section='dashboard'">Drive<span>Easy</span><small>FLEET MANAGEMENT</small></a>
<p class="label">ESPACE AGENCE</p><button [class.active]="section==='dashboard'" (click)="section='dashboard'">◫ &nbsp; Tableau de bord</button><button [class.active]="section==='vehicles'" (click)="section='vehicles'">▣ &nbsp; Véhicules</button><button [class.active]="section==='rentals'" (click)="section='rentals'">↗ &nbsp; Locations</button><button [class.active]="section==='clients'" (click)="section='clients'">♙ &nbsp; Clients</button>
<div class="sidebar-foot"><i></i> API Gateway <b>{{apiState}}</b></div></aside><main><header><div><span class="crumb">DRIVEEASY /</span> <b>{{title}}</b></div><div class="agent"><span>Administration</span><strong>AD</strong></div></header>
<section class="content"><div class="welcome"><div><p class="eyebrow">ESPACE DE GESTION</p><h1>{{section==='dashboard'?'Vue d’ensemble':title}}</h1><p>Suivez votre flotte et gérez les opérations de location.</p></div><div class="actions">@if (section!=='dashboard') {
<button class="primary" (click)="openCreate()">＋ {{section==='vehicles'?'Ajouter véhicule':section==='clients'?'Ajouter client':'Nouvelle location'}}</button>
}<button class="refresh" (click)="reload()">↻ &nbsp; Actualiser</button></div></div>
@if (error) {
  <div class="notice">{{error}}</div>
}
@if (showForm) {
  <section class="panel form-panel"><div class="panel-head"><div><h2>{{editingId?'Modifier':'Créer'}} {{section==='vehicles'?'un véhicule':section==='clients'?'un client':'une location'}}</h2><p>Les champs obligatoires sont validés par le service.</p></div><button class="refresh" type="button" (click)="showForm=false">Fermer</button></div>
  @if (section==='vehicles') {
    <form (ngSubmit)="saveVehicle()" class="form-grid"><label>Immatriculation<input required [(ngModel)]="formData['immatriculation']" name="immatriculation"></label><label>Marque<input required [(ngModel)]="formData['marque']" name="marque"></label><label>Modèle<input required [(ngModel)]="formData['modele']" name="modele"></label><label>Année<input required type="number" min="1990" max="2026" [(ngModel)]="formData['annee']" name="annee"></label><label>Couleur<input required [(ngModel)]="formData['couleur']" name="couleur"></label><label>Carburant<select required [(ngModel)]="formData['carburant']" name="carburant"><option value="ESSENCE">ESSENCE</option><option value="DIESEL">DIESEL</option><option value="HYBRIDE">HYBRIDE</option><option value="ELECTRIQUE">ELECTRIQUE</option></select></label><label>Boîte<select required [(ngModel)]="formData['boite']" name="boite"><option value="MANUELLE">MANUELLE</option><option value="AUTOMATIQUE">AUTOMATIQUE</option></select></label><label>Catégorie<select required [(ngModel)]="formData['categorie']" name="categorie"><option value="ECONOMIQUE">ECONOMIQUE</option><option value="BERLINE">BERLINE</option><option value="SUV">SUV</option><option value="LUXE">LUXE</option><option value="UTILITAIRE">UTILITAIRE</option></select></label><label>Places<input required type="number" min="1" [(ngModel)]="formData['nbPlaces']" name="nbPlaces"></label><label>Kilométrage<input required type="number" min="0" [(ngModel)]="formData['kilometrage']" name="kilometrage"></label><label>Prix / jour (TND)<input required type="number" min="0.01" step="0.01" [(ngModel)]="formData['prixJournalier']" name="prixJournalier"></label><label>Image (URL)<input [(ngModel)]="formData['imageUrl']" name="imageUrl"></label><div class="form-actions"><button class="primary" type="submit">Enregistrer</button></div></form>
  }
  @if (section==='clients') {
    <form (ngSubmit)="saveClient()" class="form-grid"><label>CIN<input required [(ngModel)]="formData['cin']" name="cin"></label><label>Nom<input required [(ngModel)]="formData['nom']" name="nom"></label><label>Prénom<input required [(ngModel)]="formData['prenom']" name="prenom"></label><label>Date de naissance<input required type="date" [(ngModel)]="formData['dateNaissance']" name="dateNaissance"></label><label>Email<input required type="email" [(ngModel)]="formData['email']" name="email"></label><label>Téléphone<input required [(ngModel)]="formData['telephone']" name="telephone"></label><label>Adresse<input required [(ngModel)]="formData['adresse']" name="adresse"></label><label>N° permis<input required [(ngModel)]="formData['numeroPermis']" name="numeroPermis"></label><label>Expiration permis<input required type="date" [(ngModel)]="formData['dateExpirationPermis']" name="dateExpirationPermis"></label><div class="form-actions"><button class="primary" type="submit">Enregistrer</button></div></form>
  }
  @if (section==='rentals') {
    <div class="form-grid"><label>Client<select [(ngModel)]="formData['clientId']" name="clientId">@for (c of clients; track c) {
      <option [ngValue]="c.id">{{c.prenom}} {{c.nom}} · #{{c.id}}</option>
    }</select></label><label>Véhicule<select [(ngModel)]="formData['vehiculeId']" name="vehiculeId">@for (v of availableVehicles; track v) {
    <option [ngValue]="v.id">{{v.marque}} {{v.modele}} · {{v.prixJournalier}} TND/j</option>
    }</select></label><label>Date de début<input type="date" [(ngModel)]="formData['dateDebut']" name="dateDebut"></label><label>Date de fin prévue<input type="date" [(ngModel)]="formData['dateFinPrevue']" name="dateFinPrevue"></label><label>Kilométrage départ<input type="number" min="0" [(ngModel)]="formData['kmDepart']" name="kmDepart"></label><div class="form-actions"><button class="refresh" type="button" (click)="simulate()">Simuler le tarif</button><button class="primary" type="button" [disabled]="!simulation" (click)="saveRental()">Confirmer la réservation</button></div>@if (simulation) {
    <p class="simulation">{{simulation['nombreJours']}} jours · {{simulation['montantTotalEstime'] | number:'1.2-2'}} TND estimés · remise {{(simulation['tauxRemiseFidelite']*100) | number:'1.0-0'}}%</p>
  }</div>
}
</section>
}
@if (section==='dashboard') {
  <div class="stats"><article><span>CHIFFRE D’AFFAIRES · MOIS</span><strong>{{stats?.chiffreAffairesMoisCourant ?? 0 | number:'1.2-2'}} <small>TND</small></strong><em>Locations terminées et en cours</em></article><article><span>LOCATIONS EN COURS</span><strong>{{stats?.locationsEnCours ?? 0}}</strong><em>Véhicules actuellement loués</em></article><article><span>TAUX D’OCCUPATION</span><strong>{{stats?.tauxOccupationParc ?? 0}}<small>%</small></strong><em>Sur l’ensemble du parc</em></article><article><span>LOCATIONS AU TOTAL</span><strong>{{stats?.totalLocations ?? rentals.length}}</strong><em>Depuis le démarrage</em></article></div>
  <div class="columns"><article class="panel"><div class="panel-head"><div><h2>Locations récentes</h2><p>Dernières réservations de l’agence</p></div><button class="link" (click)="section='rentals'">Tout voir →</button></div><div class="table-wrap"><table><thead><tr><th>RÉF.</th><th>CLIENT</th><th>PÉRIODE</th><th>MONTANT</th><th>STATUT</th></tr></thead><tbody>@for (r of rentals.slice(0,6); track r) {
  <tr><td>#{{r.id}}</td><td>Client #{{r.clientId}}</td><td>{{r.dateDebut}} → {{r.dateFinPrevue}}</td><td>{{r.montantTotal | number:'1.2-2'}} TND</td><td><span class="badge" [class.green]="r.statut==='EN_COURS'" [class.blue]="r.statut==='RESERVEE'">{{r.statut}}</span></td></tr>
  }@if (!rentals.length) {
  <tr><td colspan="5" class="empty">Aucune location à afficher.</td></tr>
  }</tbody></table></div></article><article class="panel fleet"><div class="panel-head"><div><h2>État du parc</h2><p>Disponibilité des véhicules</p></div></div><div class="fleet-count"><strong>{{vehicles.length}}</strong><span>véhicules référencés</span></div><div class="fleet-row"><span><i class="dot available"></i>Disponibles</span><b>{{countVehicle('DISPONIBLE')}}</b></div><div class="fleet-row"><span><i class="dot rented"></i>Loués</span><b>{{countVehicle('LOUE')}}</b></div><div class="fleet-row"><span><i class="dot maintenance"></i>En maintenance</span><b>{{countVehicle('MAINTENANCE')}}</b></div></article></div>
}
@if (section==='vehicles'||section==='rentals'||section==='clients') {
  <section class="panel list-panel"><div class="panel-head"><div><h2>{{title}}</h2><p>Données chargées depuis les microservices via la gateway.</p></div><input placeholder="Filtrer la liste…" (input)="filter=$any($event.target).value.toLowerCase()"></div>
  @if (section==='vehicles') {
    <div class="table-wrap"><table><thead><tr><th>VÉHICULE</th><th>IMMATRICULATION</th><th>TARIF / JOUR</th><th>STATUT</th><th></th></tr></thead><tbody>@for (v of vehicles; track v) {
    <tr [hidden]="!matches(v)"><td>{{v.marque}} {{v.modele}}</td><td>{{v.immatriculation}}</td><td>{{v.prixJournalier | number:'1.2-2'}} TND</td><td><span class="badge" [class.green]="v.statut==='DISPONIBLE'">{{v.statut}}</span></td><td><button class="row-action" (click)="editVehicle(v)">Modifier</button><button class="row-action danger" (click)="deleteRecord('vehicules',v.id)">Supprimer</button></td></tr>
  }</tbody></table></div>
}
@if (section==='rentals') {
  <div class="table-wrap"><table><thead><tr><th>RÉF.</th><th>CLIENT</th><th>VÉHICULE</th><th>PÉRIODE</th><th>MONTANT</th><th>STATUT</th><th>ACTIONS</th></tr></thead><tbody>@for (r of rentals; track r) {
  <tr [hidden]="!matches(r)"><td>#{{r.id}}</td><td>#{{r.clientId}}</td><td>#{{r.vehiculeId}}</td><td>{{r.dateDebut}} → {{r.dateFinPrevue}}</td><td>{{r.montantTotal | number:'1.2-2'}} TND</td><td><span class="badge">{{r.statut}}</span></td><td>@if (r.statut==='RESERVEE') {
  <button class="row-action" (click)="rentalAction(r.id,'depart')">Départ</button>
  }@if (r.statut==='RESERVEE') {
  <button class="row-action danger" (click)="rentalAction(r.id,'annulation')">Annuler</button>
  }@if (r.statut==='EN_COURS') {
  <button class="row-action" (click)="returningId=r.id">Retour</button>
}</td></tr>
}</tbody></table>@if (returningId) {
<div class="return-box"><label>Kilométrage au retour<input type="number" min="0" [(ngModel)]="returnKm" name="returnKm"></label><button class="primary" (click)="finishReturn()">Confirmer le retour</button><button class="row-action" (click)="returningId=null">Fermer</button></div>
}@if (returnResult) {
<article class="receipt"><div><h3>Récapitulatif de retour · Location #{{returnResult.id}}</h3><p>Montant final : <b>{{returnResult.montantTotal | number:'1.2-2'}} TND</b> · Pénalité : <b>{{returnResult.penalite | number:'1.2-2'}} TND</b></p></div><button class="refresh" (click)="printReceipt()">Imprimer</button></article>
}</div>
}
@if (section==='clients') {
  <div class="table-wrap"><table><thead><tr><th>CLIENT</th><th>CIN</th><th>EMAIL</th><th>FIDÉLITÉ</th><th></th></tr></thead><tbody>@for (c of clients; track c) {
  <tr [hidden]="!matches(c)"><td>{{c.prenom}} {{c.nom}}</td><td>{{c.cin}}</td><td>{{c.email}}</td><td><span class="badge" [class.green]="c.categorieClient==='VIP'">{{c.categorieClient}}</span></td><td><button class="row-action" (click)="inspectClient(c)">Fiche</button><button class="row-action" (click)="editClient(c)">Modifier</button><button class="row-action danger" (click)="deleteRecord('clients',c.id)">Supprimer</button></td></tr>
  }@if (!clients.length) {
  <tr><td colspan="5" class="empty">Aucun client à afficher.</td></tr>
}</tbody></table>@if (selectedClient) {
<article class="client-card"><div><h3>{{selectedClient.prenom}} {{selectedClient.nom}}</h3><p>{{selectedClient.email}} · {{selectedClient.telephone}} · CIN {{selectedClient.cin}}</p><p>Permis : {{selectedClient.numeroPermis}} · expiration {{selectedClient.dateExpirationPermis}}</p><span class="badge" [class.green]="eligibility?.['eligible']">{{eligibility?.['motif'] || 'Vérification en cours…'}}</span></div><button class="row-action" (click)="selectedClient=null">Fermer</button><div class="history"><b>Historique des locations ({{clientRentals.length}})</b>@for (r of clientRentals; track r) {<p>#{{r.id}} · Véhicule #{{r.vehiculeId}} · {{r.dateDebut}} → {{r.dateFinPrevue}} · {{r.statut}}</p>}</div></article>
}</div>
}</section>
}
<footer>DriveEasy <span>·</span> Plateforme de gestion de flotte</footer></section></main></div>` })
export class AppComponent implements OnInit {
  private http = inject(HttpClient); section = 'dashboard'; apiState = 'Connexion…'; error = ''; filter = '';
  vehicles: Vehicle[] = []; rentals: Rental[] = []; clients: Client[] = []; stats: Stats | null = null;
  showForm = false; editingId: number | null = null; returningId: number | null = null; returnKm = 0;
  availableVehicles: Vehicle[] = []; simulation: Record<string, number> | null = null;
  returnResult: Rental | null = null; selectedClient: Client | null = null;
  eligibility: Record<string, any> | null = null; clientRentals: Rental[] = [];
  formData: Record<string, any> = {};
  get title(): string { return ({ dashboard: 'Tableau de bord', vehicles: 'Véhicules', rentals: 'Locations', clients: 'Clients' } as Record<string, string>)[this.section]; }
  ngOnInit(): void { this.reload(); }
  reload():
   void { this.error = ''; let failed = false; let completed = 0; const done = (): void => { completed++; if (failed) { this.apiState = 'Hors ligne'; this.error = 'Impossible de joindre l’API Gateway. Vérifiez que les services sont démarrés sur localhost:8080.'; } else if (completed === 4) this.apiState = 'Connectée'; };
    const gateway = 'http://localhost:8080/api';
    this.http.get<Vehicle[]>(gateway + '/vehicules').subscribe({ next: v => { this.vehicles = v; done(); }, error: () => { failed = true; done(); } });
    this.http.get<Rental[]>(gateway + '/locations').subscribe({ next: r => { this.rentals = r; done(); }, error: () => { failed = true; done(); } });
    this.http.get<Stats>(gateway + '/locations/statistiques').subscribe({ next: s => { this.stats = s; done(); }, error: () => { failed = true; done(); } });
    this.http.get<Client[]>(gateway + '/clients').subscribe({ next: c => { this.clients = c; done(); }, error: () => { failed = true; done(); } });
  }
  countVehicle(status: string): number { return this.vehicles.filter(v => v.statut === status).length; }
  matches(value: object): boolean { return JSON.stringify(value).toLowerCase().includes(this.filter); }
  openCreate(): void {
    this.editingId = null; this.simulation = null;
    const today = new Date().toISOString().slice(0, 10);
    if (this.section === 'vehicles') this.formData = { immatriculation: '', marque: '', modele: '', annee: new Date().getFullYear(), couleur: '', carburant: 'ESSENCE', boite: 'MANUELLE', nbPlaces: 5, kilometrage: 0, prixJournalier: 100, statut: 'DISPONIBLE', imageUrl: '', categorie: 'ECONOMIQUE' };
    else if (this.section === 'clients') this.formData = { cin: '', nom: '', prenom: '', dateNaissance: '', email: '', telephone: '', adresse: '', numeroPermis: '', dateExpirationPermis: '' };
    else { this.formData = { clientId: this.clients[0]?.id ?? null, vehiculeId: null, dateDebut: today, dateFinPrevue: today, kmDepart: 0 }; this.availableVehicles = this.vehicles.filter(v => v.statut === 'DISPONIBLE'); }
    this.showForm = true;
  }
  editVehicle(v: Vehicle): void { this.section = 'vehicles'; this.editingId = v.id; this.formData = { ...v, annee: v.annee ?? 2022, couleur: v.couleur ?? '', carburant: v.carburant ?? 'ESSENCE', boite: v.boite ?? 'MANUELLE', nbPlaces: v.nbPlaces ?? 5, kilometrage: v.kilometrage ?? 0, categorie: v.categorie ?? 'ECONOMIQUE' }; this.showForm = true; }
  editClient(c: Client): void { this.section = 'clients'; this.editingId = c.id; this.formData = { ...c, dateNaissance: c.dateNaissance ?? '', dateExpirationPermis: c.dateExpirationPermis ?? '' }; this.showForm = true; }
  saveVehicle(): void { const url = `${this.gateway}/vehicules${this.editingId ? '/' + this.editingId : ''}`; const call = this.editingId ? this.http.put(url, this.formData) : this.http.post(url, this.formData); call.subscribe({ next: () => this.saved('Véhicule enregistré.'), error: e => this.fail(e) }); }
  saveClient(): void { const url = `${this.gateway}/clients${this.editingId ? '/' + this.editingId : ''}`; const call = this.editingId ? this.http.put(url, this.formData) : this.http.post(url, this.formData); call.subscribe({ next: () => this.saved('Client enregistré.'), error: e => this.fail(e) }); }
  simulate(): void { this.simulation = null; this.http.post<Record<string, number>>(`${this.gateway}/locations/simulation`, { clientId: +this.formData['clientId'], vehiculeId: +this.formData['vehiculeId'], dateDebut: this.formData['dateDebut'], dateFinPrevue: this.formData['dateFinPrevue'] }).subscribe({ next: s => this.simulation = s, error: e => this.fail(e) }); }
  saveRental(): void { this.http.post(`${this.gateway}/locations`, { ...this.formData, clientId: +this.formData['clientId'], vehiculeId: +this.formData['vehiculeId'], kmDepart: +this.formData['kmDepart'] }).subscribe({ next: () => this.saved('Réservation créée.'), error: e => this.fail(e) }); }
  rentalAction(id: number, action: string): void { this.http.patch(`${this.gateway}/locations/${id}/${action}`, {}).subscribe({ next: () => this.saved(action === 'depart' ? 'Départ enregistré.' : 'Réservation annulée.'), error: e => this.fail(e) }); }
  finishReturn(): void { if (!this.returningId) return; this.http.patch<Rental>(`${this.gateway}/locations/${this.returningId}/retour`, { kmRetour: +this.returnKm, dateRetourEffectif: new Date().toISOString().slice(0, 10) }).subscribe({ next: result => { this.returnResult = result; this.returningId = null; this.saved('Retour enregistré avec calcul des pénalités.'); }, error: e => this.fail(e) }); }
  inspectClient(client: Client): void { this.selectedClient = client; this.http.get<Client>(`${this.gateway}/clients/${client.id}`).subscribe({ next: c => this.selectedClient = c, error: e => this.fail(e) }); this.http.get<Record<string, any>>(`${this.gateway}/clients/${client.id}/eligibilite`).subscribe({ next: result => this.eligibility = result, error: e => this.fail(e) }); this.http.get<Rental[]>(`${this.gateway}/locations?clientId=${client.id}`).subscribe({ next: rows => this.clientRentals = rows, error: e => this.fail(e) }); }
  printReceipt(): void { window.print(); }
  deleteRecord(resource: string, id: number): void { if (!window.confirm(`Supprimer l’élément #${id} ?`)) return; this.http.delete(`${this.gateway}/${resource}/${id}`).subscribe({ next: () => this.reload(), error: e => this.fail(e) }); }
  private get gateway(): string { return 'http://localhost:8080/api'; }
  private saved(message: string): void { this.showForm = false; this.error = message; this.reload(); }
  private fail(error: { error?: { message?: string } }): void { this.error = error.error?.message ?? 'Opération impossible. Vérifiez les données et la disponibilité de la gateway.'; }
}
