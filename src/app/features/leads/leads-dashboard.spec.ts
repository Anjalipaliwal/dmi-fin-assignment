// Clear removes the status and date filters and leaves the search and stage alone.
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HeaderSearch } from '../../shared/header-search';
import { LeadsDashboard } from './leads-dashboard';

describe('leads dashboard', () => {
  it('keeps the header search and the stage when filters are cleared', async () => {
    await TestBed.configureTestingModule({
      imports: [LeadsDashboard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const fixture = TestBed.createComponent(LeadsDashboard);
    const http = TestBed.inject(HttpTestingController);
    const search = TestBed.inject(HeaderSearch);
    fixture.detectChanges();
    http.expectOne('/api/leads').flush([]);

    search.searchText.set('priya');
    fixture.componentInstance.selectedStage.set('kyc-approved');
    fixture.componentInstance.selectedStatuses.set(['Pending']);
    fixture.componentInstance.fromDate.set('2024-01-01');
    fixture.componentInstance.toDate.set('2024-02-01');
    fixture.componentInstance.clearFilters();

    expect(search.searchText()).toBe('priya');
    expect(fixture.componentInstance.selectedStage()).toBe('kyc-approved');
    expect(fixture.componentInstance.selectedStatuses()).toEqual([]);
    expect(fixture.componentInstance.fromDate()).toBe('');
    expect(fixture.componentInstance.toDate()).toBe('');
    http.verify();
  });
});
