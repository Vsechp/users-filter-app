import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
  active: boolean;
}

@Injectable({providedIn: 'root'})
export class UsersDataService {
  private readonly _users$ = new BehaviorSubject<User[]>([
    {id: 1, name: 'Andrew', email: 'andrew@example.com', active: true},
    {id: 2, name: 'Aleksei', email: 'aleksei@example.com', active: false},
    {id: 3, name: 'Sasha', email: 'sasha@example.com', active: true},
    {id: 4, name: 'Dan', email: 'dana@example.com', active: false},
    {id: 5, name: 'Helene', email: 'helene@example.com', active: true},
    {id: 6, name: 'Sergei', email: 'sergei@example.com', active: true},
    {id: 7, name: 'Anton', email: 'anton@example.com', active: true},
    {id: 8, name: 'Todd', email: 'todd@example.com', active: true},
    {id: 9, name: 'Eugene', email: 'eugene@example.com', active: false},
  ]);

  get users$() {
    return this._users$.asObservable();
  }
}
