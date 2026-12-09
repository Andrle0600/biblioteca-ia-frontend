import { afterNextRender, ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '@app/services/auth.service';

declare var bootstrap: any;

@Component({
  selector: 'app-principal-navbar',
  templateUrl: './principal-navbar.component.html',
  styleUrl: './principal-navbar.component.scss',
  imports: [RouterModule, ReactiveFormsModule, CommonModule]
})
export class PrincipalNavbarComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  usuarioAutenticado = false;
  esAdmin = false;
  loginForm!: FormGroup;
  loginError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    afterNextRender(() => {
      this.authService.user$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        this.usuarioAutenticado = this.authService.isAuthenticated();
        this.esAdmin = this.authService.canAccessDashboard();
        this.changeDetector.markForCheck();
      });
    });
  }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });


  }

  onLogin(): void {
    if (this.loginForm.invalid) return;

    const { username, password } = this.loginForm.value;

    this.authService.login(username, password).subscribe({
      next: () => {
        this.loginError = null;
        this.cerrarModal();
      },
      error: (error) => {
        console.error('Error al iniciar sesión:', error);
        this.loginError = error?.message || 'Credenciales incorrectas';
      }
    });
  }

  cerrarModal(): void {
    const modalElement = document.getElementById('loginModal');
    if (modalElement) {
      const modalInstance = bootstrap.Modal.getInstance(modalElement);
      if (modalInstance) {
        modalInstance.hide();
      } else {
        new bootstrap.Modal(modalElement).hide();
      }
    }
  }

  logout() {
    this.authService.logout();
  }
}
