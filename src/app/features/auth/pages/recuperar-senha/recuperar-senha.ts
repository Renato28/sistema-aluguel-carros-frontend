import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { Auth } from "../../services/auth";

@Component({
    selector: 'app-recuperar-senha',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './recuperar-senha.html',
    styleUrl: './recuperar-senha.scss'
})
export class RecuperarSenha {

    private readonly authService = inject(Auth);
    private readonly cdr = inject(ChangeDetectorRef);

    mensagemErro = '';
    mensagemSucesso = '';
    carregando = false;

    recuperarSenhaForm = new FormGroup({
        email: new FormControl('', [Validators.required, Validators.email, Validators.maxLength(150)])
    });

    onSubmit(): void {
        if (this.recuperarSenhaForm.invalid) {
            this.recuperarSenhaForm.markAllAsTouched();
            return;
        }
        
        this.mensagemErro = '';
        this.mensagemSucesso = '';
        this.carregando = true;

        this.authService.recuperarSenha({
            email: this.recuperarSenhaForm.controls.email.value!
        }).subscribe({
            next: (response) => {
                this.carregando = false;
                this.mensagemSucesso = response.mensagem;
                this.cdr.markForCheck();
            },
            error: (error) => {
                console.error('Erro ao solicitar recuperação de senha', error);
                this.carregando = false;
                this.mensagemErro = 'Não foi possível solicitar a recuperação de senha. Tente novamente.';
                this.cdr.markForCheck();
            }
        });

    }
}