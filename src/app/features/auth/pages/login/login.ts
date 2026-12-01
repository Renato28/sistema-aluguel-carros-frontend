
import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {

  private readonly authService = inject(Auth);

  mensagemErro = '';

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
      next: (response) => {
        console.log('Login realizado com sucesso!', response);
      },
      error: (error) => {
        console.error('Erro ao realizar login:', error);
        this.mensagemErro = 'E-mail ou senha inválidos.';
      }
    });
  }
}
