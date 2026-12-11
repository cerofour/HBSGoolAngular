import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CashierDTO, RegisterCashierResult, RegisterRequestDTO } from '../../schemas/cajero';

@Injectable({
  providedIn: 'root'
})
export class CajeroService {
  private http = inject(HttpClient);
  private apiPath = 'http://100.59.206.24:8081'; 

  createCashier(data: RegisterRequestDTO): Observable<RegisterCashierResult> {
    return this.http.post<RegisterCashierResult>(`${this.apiPath}/api/cajero`, data);
  }

  getAllCashier(): Observable<CashierDTO[]> {
    return this.http.get<CashierDTO[]>(`${this.apiPath}/api/cajero`);
  }
}
