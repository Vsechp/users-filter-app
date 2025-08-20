import { Component, ChangeDetectionStrategy, inject, signal, Pipe, PipeTransform, ElementRef, ChangeDetectorRef, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { UsersDataService, User } from './users-data';
import { combineLatest, debounceTime, distinctUntilChanged, map, startWith } from 'rxjs';
import { trigger, transition, style, animate, query, stagger, state } from '@angular/animations';

@Pipe({ name: 'hl', standalone: true })
export class HighlightPipe implements PipeTransform {
  transform(text: string, query: string): string {
    const q = (query ?? '').trim();
    if (!q) return text;
    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(esc, 'ig'), m => `<mark>${m}</mark>`);
  }
}

type Status = 'all' | 'active' | 'inactive';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HighlightPipe],
  templateUrl: './users.html',
  styleUrls: ['./users.css'],
  animations: [
    trigger('listIn', [
      transition(':enter', [
        query('.row', [
          style({ opacity: 0, transform: 'translateY(6px)' }),
          stagger(50, animate('180ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })))
        ], { optional: true })
      ])
    ]),
    trigger('rowState', [
      state('default', style({ transform: 'scale(1)' })),
      state('selected', style({ transform: 'scale(1.003)' })),
      transition('default <=> selected', animate('120ms ease-out')),
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(4px)' }),
        animate('150ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class UsersComponent implements OnInit, OnDestroy {
  private readonly data = inject(UsersDataService);
  
  constructor(
    private host: ElementRef<HTMLElement>,
    private cdr: ChangeDetectorRef
  ) {}

  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly statusCtrl = new FormControl<Status>('all', { nonNullable: true });

  readonly selectedEmail = signal<string | null>(null);

  private readonly term$ = this.searchCtrl.valueChanges.pipe(
    startWith(this.searchCtrl.value),
    debounceTime(160),
    distinctUntilChanged()
  );
  private readonly status$ = this.statusCtrl.valueChanges.pipe(
    startWith(this.statusCtrl.value),
    distinctUntilChanged()
  );

  readonly filteredUsers$ = combineLatest([this.data.users$, this.term$, this.status$]).pipe(
    map(([users, term, status]) => {
      const q = term.trim().toLowerCase();
      return users.filter(u => {
        const byName = !q || u.name.toLowerCase().includes(q);
        const byStatus =
          status === 'all' ||
          (status === 'active' && u.active) ||
          (status === 'inactive' && !u.active);
        return byName && byStatus;
      });
    })
  );

  select(u: User) { this.selectedEmail.set(u.email); }
  clearSelection() { this.selectedEmail.set(null); }

  rowAnimState(email: string) { return this.selectedEmail() === email ? 'selected' : 'default'; }
  trackById(_: number, u: User) { return u.id; }

  ngOnInit() {
    document.addEventListener('click', this.handleClick.bind(this));
  }

  ngOnDestroy() {
    document.removeEventListener('click', this.handleClick.bind(this));
  }

  private handleClick(ev: MouseEvent) {
    const target = ev.target as HTMLElement;
    const table = target.closest('.table');
    
    if (table) return;
    
    this.clearSelection();
  }
}
