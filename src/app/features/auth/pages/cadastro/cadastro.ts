import { Component, inject } from "@angular/core";
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from '@angular/forms'
import { Router, RouterLink } from "@angular/router";
import { Auth } from "../../services/auth";

@Component({
    selector: 'app-cadastro',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './cadastro.html',
    styleUrl: './cadastro.scss'
})
export class Cadastro {

    private readonly authService = inject(Auth);
    private readonly router = inject(Router);

    mensagemErro = '';
    mensagemSucesso = '';
    carregando = false;

    private readonly ontem = new Date();

    readonly dataMaxima = (() => {
      this.ontem.setDate(this.ontem.getDate() - 1);

    const ano = this.ontem.getFullYear();
    const mes = String(this.ontem.getMonth() + 1).padStart(2, '0');
    const dia = String(this.ontem.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
    })();

    cadastroForm = new FormGroup({
        nome: new FormControl('', [Validators.required, Validators.maxLength(150)]),
        cpf: new FormControl('', [Validators.required, Validators.pattern(/^\d{11}$/)]),
        email: new FormControl('', [Validators.required, Validators.email, Validators.maxLength(150)]),
        senha: new FormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]),
        telefone: new FormControl('', [Validators.maxLength(20)]),
        dataNascimento: new FormControl('')
    });

    onSubmit(): void {
        if (this.cadastroForm.invalid) {
            this.cadastroForm.markAllAsTouched();
            return;
        }

        this.mensagemErro = '';
        this.mensagemSucesso = '';
        this.carregando = true;

        const dados = this.cadastroForm.getRawValue();

        this.authService.cadastrarCliente({
            nome: dados.nome!,
            cpf: dados.cpf!,
            email: dados.email!,
            senha: dados.senha!,
            telefone: dados.telefone || undefined,
            dataNascimento: dados.dataNascimento || undefined,
        }).subscribe({
            next: () => {
                this.carregando = false;
                this.mensagemSucesso = 'Cadastro realizado com sucesso! Você já pode acessar sua conta.';
            },
            error: (error) => {
                console.error('Erro ao cadastrar cliente:', error);
                this.carregando = false;
                this.mensagemErro = 'Não foi possível realizar o cadastro. Verifique os dados e tente novamente.';
            }
        });
    }
}