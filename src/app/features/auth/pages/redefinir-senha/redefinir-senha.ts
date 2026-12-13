
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

const senhasIguaisValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const novaSenha = control.get('novaSenha')?.value;
  const confirmarSenha = control.get('confirmarSenha')?.value;

  if (!novaSenha || !confirmarSenha) {
    return null;
  }

  return novaSenha === confirmarSenha ? null : { senhasDiferentes: true };
};

@Component({
  selector: 'app-redefinir-senha',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './redefinir-senha.html',
  styleUrl: './redefinir-senha.scss'
})
export class RedefinirSenha {
  private readonly authService = inject(Auth);
  private readonly route = inject(ActivatedRoute);

  readonly token = this.route.snapshot.queryParamMap.get('token') ?? '';

  mensagemErro = '';
  mensagemSucesso = '';
  carregando = false;

  redefinirSenhaForm = new FormGroup(
    {
      novaSenha: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(100)
      ]),
      confirmarSenha: new FormControl('', [
        Validators.required
      ])
    },
    { validators: senhasIguaisValidator }
  );

  onSubmit(): void {
    if (!this.token) {
      this.mensagemErro = 'Link de redefinição inválido ou sem token.';
      return;
    }

    if (this.redefinirSenhaForm.invalid) {
      this.redefinirSenhaForm.markAllAsTouched();
      return;
    }

    this.mensagemErro = '';
    this.mensagemSucesso = '';
    this.carregando = true;

    this.authService.redefinirSenha({
      token: this.token,
      novaSenha: this.redefinirSenhaForm.controls.novaSenha.value!
    }).subscribe({
      next: (response) => {
        this.carregando = false;
        this.mensagemSucesso = response.mensagem;
        this.redefinirSenhaForm.reset();
      },
      error: (error) => {
        console.error('Erro ao redefinir senha', error);
        this.carregando = false;
        this.mensagemErro =
          error.error?.mensagem ??
          'Não foi possível redefinir sua senha. O link pode estar inválido ou expirado.';
      }
    });
  }
}
