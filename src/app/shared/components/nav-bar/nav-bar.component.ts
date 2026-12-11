import { Component, OnInit, OnDestroy } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { AuthService } from 'src/app/pages/auth/services/auth.service';
import { NavigationEnd, Router } from '@angular/router';

export interface SidebarItem {
  label: string;
  icon: string;
  routerLink: string;
}

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.css'],
})
export class NavBarComponent implements OnInit, OnDestroy {
  items: MenuItem[] | undefined;
  itemsSidebar: SidebarItem[] = [
    {
      label: 'Mi cuenta',
      icon: 'pi-user',
      routerLink: 'my-family/my-account',
    },
    {
      label: 'Mis cursos',
      icon: 'pi-desktop',
      routerLink: 'my-family/mis-cursos',
    },
    {
      label: 'Mi progreso',
      icon: 'pi-chart-line',
      routerLink: 'my-family/my-progress',
    },
    {
      label: 'Mi comunidad',
      icon: 'pi-users',
      routerLink: 'my-family/my-community',
    },
    {
      label: 'Mi certificación',
      icon: 'pi-bookmark',
      routerLink: 'my-family/mycertification',
    },
    {
      label: 'Mi facturación',
      icon: 'pi-file',
      routerLink: 'my-family/my-billing',
    },
  ];
  userItems: MenuItem[];
  countCart$: Observable<number>;
  countNotifications$: Observable<number>;
  searchQuery = '';
  searchVisible = false;

  isRegisterRoute$ = new BehaviorSubject<boolean>(false);
  private destroy$ = new Subject<void>();

  constructor(
    private cart: CartService,
    public auth: AuthService,
    public router: Router,
  ) {
    this.countCart$ = cart.items$.pipe(map((items) => items.length));
    //Falta implementar la lógica de notificaciones
    this.countNotifications$ = cart.items$.pipe(map((items) => items.length));
  }

  buscar() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/courses'], {
        queryParams: { q: this.searchQuery },
      });
    }
  }

  ngOnInit(): void {
    // Evalúa la ruta inicial al cargar la barra
    this.updateRouteState(this.router.url);

    // Escucha cambios posteriores de navegación
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd,
        ),
        takeUntil(this.destroy$),
      )
      .subscribe((event) => {
        this.updateRouteState(event.urlAfterRedirects);
      });

    this.userItems = [
      {
        label: 'Cerrar sesión',
        icon: 'pi pi-sign-out',
        command: () => this.logout(),
      },
    ];
    this.items = [
      {
        label: 'Home',
        icon: 'pi pi-fw pi-home',
        styleClass: 'custom-menu-item',
        routerLink: '/',
      },
      {
        label: 'Cursos',
        icon: 'pi pi-fw pi-book',
        styleClass: 'custom-menu-item',
        routerLink: '/courses',
        items: [
          {
            label: 'Todos los cursos',
            icon: 'pi pi-fw pi-book',
            styleClass: 'custom-menu-item',
            routerLink: '/courses',
          },
          {
            label: 'Padres',
            icon: 'pi pi-fw pi-book',
            styleClass: 'custom-menu-item',
            routerLink: '/courses',
          },
          {
            label: 'Jóvenes',
            icon: 'pi pi-fw pi-book',
            styleClass: 'custom-menu-item',
            routerLink: '/courses',
          },
          {
            label: 'Niños',
            icon: 'pi pi-fw pi-book',
            styleClass: 'custom-menu-item',
            routerLink: '/courses',
          },
        ],
      },
      {
        label: 'Acerca de Nosotros',
        icon: 'pi pi-fw pi-users',
        styleClass: 'custom-menu-item',
        routerLink: '/about',
      },
    ];
  }

  private updateRouteState(url: string): void {
    const cleanUrl = url.split('?')[0].split('#')[0].replace(/^\/+/, '');
    const isAuthFormRoute = ['auth/register', 'auth/verify-email'].includes(
      cleanUrl,
    );
    this.isRegisterRoute$.next(isAuthFormRoute);
  }

  logout(): void {
    this.auth.logout();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
