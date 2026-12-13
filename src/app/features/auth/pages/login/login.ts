
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Auth } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {

  private readonly authService = inject(Auth);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  mensagemErro = '';
  mostrarSenha = false;

  alternarVisibilidadeSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  loginForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    senha: new FormControl('', [
      Validators.required,
      Validators.minLength(6)
    ])
  });

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.mensagemErro = '';
    this.authService.login({
      email: this.loginForm.controls.email.value!,
      senha: this.loginForm.controls.senha.value!
    }).subscribe({
    next: () => {
     this.router.navigate(['/categorias']);
    },
      error: (error) => {
        console.error('Erro ao realizar login:', error);
        this.mensagemErro = 'E-mail ou senha inválidos.';
        this.cdr.markForCheck();
      }
    });
  }
}
