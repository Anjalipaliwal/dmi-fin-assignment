// Header used on every screen: logo, navigation, dashboard search, and help.
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HeaderSearch } from '../header-search';

@Component({
  selector: 'app-topbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Topbar {
  protected readonly search = inject(HeaderSearch);
  private readonly router = inject(Router);
  private readonly url = signal(this.router.url);

  protected readonly helpOpen = signal(false);
  protected readonly links = [
    { path: '/applications', label: 'Applications' },
    { path: '/kyb', label: 'KYB' },
    { path: '/dashboard', label: 'Dashboard' },
  ];
  // True only on the dashboard, which is the screen with the lead search box.
  protected readonly showSearch = computed(() => this.url().startsWith('/dashboard'));

  // Remembers the current URL so the search box can show and hide after navigation.
  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.url.set(event.urlAfterRedirects);
    });
  }

  // Writes the header search text. The dashboard waits 250ms before filtering on it.
  protected onSearch(event: Event): void {
    this.search.searchText.set((event.target as HTMLInputElement).value);
  }
}
