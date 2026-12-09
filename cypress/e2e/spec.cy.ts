
describe('Login', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('deve exibir o formulário de login', () => {
    cy.contains('h2', 'Aluguel de Carros').should('be.visible');

    cy.get('#email').should('be.visible');
    cy.get('#senha').should('be.visible');

    cy.get('button[type="submit"]')
      .should('be.visible')
      .and('contain', 'Entrar');
  });

 it('deve validar campos obrigatórios', () => {
  cy.get('button[type="submit"]').click();

  cy.contains('O e-mail é obrigatório.').should('be.visible');
  cy.contains('A senha é obrigatória.').should('be.visible');
 });

it('deve validar formato do e-mail', () => {
  cy.get('#email').type('email-invalido');
  cy.get('#senha').type('123456');

  cy.get('button[type="submit"]').click();

  cy.contains('Informe um e-mail válido.').should('be.visible');
 });

it('deve validar tamanho mínimo da senha', () => {
  cy.get('#email').type('teste@exemplo.com');
  cy.get('#senha').type('123');

  cy.get('button[type="submit"]').click();

  cy.contains('A senha deve ter pelo menos 6 caracteres.')
    .should('be.visible');
 });

it('deve exibir mensagem ao informar credenciais inválidas', () => {
  cy.intercept('POST', 'http://localhost:8080/api/auth/login', {
    statusCode: 401,
    body: {}
  }).as('loginInvalido');

  cy.get('#email').type('teste@exemplo.com');
  cy.get('#senha').type('123456');

  cy.get('button[type="submit"]').click();

  cy.wait('@loginInvalido').then((interception) => {
    expect(interception.response?.statusCode).to.equal(401);
  });

  cy.get('[role="alert"]')
    .should('be.visible')
    .and('contain', 'E-mail ou senha inválidos.');
 });

it('deve realizar login com sucesso e redirecionar para categorias', () => {
  cy.intercept('POST', 'http://localhost:8080/api/auth/login', {
    statusCode: 200,
    body: {
      token: 'token-ficticio-teste',
      tipo: 'Bearer',
      expiresIn: 3600000
    }
  }).as('loginSucesso');

  cy.intercept('GET', 'http://localhost:8080/api/categorias', {
    statusCode: 200,
    body: []
  }).as('listarCategorias');

  cy.get('#email').type('teste@exemplo.com');
  cy.get('#senha').type('123456');

  cy.get('button[type="submit"]').click();

  cy.wait('@loginSucesso');
  cy.wait('@listarCategorias');

  cy.url().should('include', '/categorias');

  cy.get('h2')
    .should('be.visible')
    .and('contain', 'Categorias de veículos');

  cy.window().then((window) => {
    expect(window.localStorage.getItem('auth_token'))
      .to.equal('token-ficticio-teste');
  });
 });
});
describe('Categorias', () => {

  beforeEach(() => {
    cy.intercept('GET', 'http://localhost:8080/api/categorias', {
      statusCode: 200,
      body: [
        {
          id: 1,
          nome: 'SUV',
          descricao: 'Veículos utilitários esportivos',
          ativa: true
        },
        {
          id: 2,
          nome: 'Hatch',
          descricao: 'Veículos compactos',
          ativa: false
        }
      ]
    }).as('listarCategorias');

    cy.visit('/categorias', {
      onBeforeLoad(window) {
        window.localStorage.setItem('auth_token', 'token-ficticio-teste');
      }
    });

    cy.wait('@listarCategorias');
  });

  it('deve exibir a lista de categorias', () => {
    cy.contains('h2', 'Categorias de veículos').should('be.visible');

    cy.contains('td', 'SUV').should('be.visible');
    cy.contains('td', 'Veículos utilitários esportivos').should('be.visible');

    cy.contains('td', 'Hatch').should('be.visible');
    cy.contains('td', 'Veículos compactos').should('be.visible');

    cy.contains('span', 'Ativa').should('be.visible');
    cy.contains('span', 'Inativa').should('be.visible');
  });

  it('deve exibir mensagem quando não houver categorias cadastradas', () => {
    cy.intercept('GET', 'http://localhost:8080/api/categorias', {
      statusCode: 200,
      body: []
    }).as('listaVazia');

    cy.reload();
    cy.wait('@listaVazia');

    cy.contains('Nenhuma categoria cadastrada.').should('be.visible');
  });
  it('deve abrir o formulário de cadastro', () => {
  cy.contains('button', 'Nova categoria').click();

  cy.contains('h5', 'Cadastrar categoria').should('be.visible');

  cy.get('#nome').should('be.visible');
  cy.get('#descricao').should('be.visible');

  cy.contains('button', 'Cadastrar').should('be.visible');
});

it('deve fechar o formulário ao clicar em Cancelar', () => {
  cy.contains('button', 'Nova categoria').click();

  cy.contains('h5', 'Cadastrar categoria').should('be.visible');

  cy.contains('button', 'Cancelar').click();

  cy.contains('h5', 'Cadastrar categoria').should('not.exist');
  });

  it('deve impedir cadastro quando o nome estiver vazio', () => {
  cy.contains('button', 'Nova categoria').click();

  cy.get('#nome').type('   ');

  cy.contains('button', 'Cadastrar').click();

  cy.contains('O nome da categoria é obrigatório.')
    .should('be.visible');
 });
 it('deve cadastrar uma categoria com sucesso', () => {
  cy.intercept('POST', 'http://localhost:8080/api/categorias', {
    statusCode: 201,
    body: {
      id: 3,
      nome: 'Sedan',
      descricao: 'Veículos sedan',
      ativa: true
    }
  }).as('cadastrarCategoria');

  cy.intercept('GET', 'http://localhost:8080/api/categorias', {
    statusCode: 200,
    body: [
      {
        id: 3,
        nome: 'Sedan',
        descricao: 'Veículos sedan',
        ativa: true
      }
    ]
  }).as('atualizarCategorias');

  cy.contains('button', 'Nova categoria').click();

  cy.get('#nome').type('Sedan');
  cy.get('#descricao').type('Veículos sedan');

  cy.contains('button', 'Cadastrar').click();

  cy.wait('@cadastrarCategoria').its('request.body').should('deep.equal', {
    nome: 'Sedan',
    descricao: 'Veículos sedan'
  });

  cy.wait('@atualizarCategorias');

  cy.contains('Categoria cadastrada com sucesso.').should('be.visible');
  cy.contains('td', 'Sedan').should('be.visible');
 });
 it('deve exibir mensagem quando a categoria já estiver cadastrada', () => {
  cy.intercept('POST', 'http://localhost:8080/api/categorias', {
    statusCode: 409,
    body: {
      mensagem: 'Já existe uma categoria com esse nome.'
    }
  }).as('categoriaDuplicada');

  cy.contains('button', 'Nova categoria').click();

  cy.get('#nome').type('SUV');
  cy.get('#descricao').type('Veículos utilitários esportivos');

  cy.contains('button', 'Cadastrar').click();

  cy.wait('@categoriaDuplicada');

  cy.get('[role="alert"]')
    .should('be.visible')
    .and('contain', 'Já existe uma categoria com esse nome.');
  });
  it('deve exibir mensagem quando o usuário não tiver permissão para cadastrar', () => {
  cy.intercept('POST', 'http://localhost:8080/api/categorias', {
    statusCode: 403,
    body: {}
  }).as('semPermissao');

  cy.contains('button', 'Nova categoria').click();

  cy.get('#nome').type('Caminhonete');
  cy.get('#descricao').type('Veículos utilitários');

  cy.contains('button', 'Cadastrar').click();

  cy.wait('@semPermissao');

  cy.get('[role="alert"]')
    .should('be.visible')
    .and('contain', 'Você não tem permissão para cadastrar categorias.');
 });
 it('deve exibir mensagem quando ocorrer erro ao carregar categorias', () => {
  cy.intercept('GET', 'http://localhost:8080/api/categorias', {
    statusCode: 500,
    body: {}
  }).as('erroAoListar');

  cy.reload();

  cy.wait('@erroAoListar');

  cy.get('[role="alert"]')
    .should('be.visible')
    .and('contain', 'Não foi possível carregar as categorias.');
 });
 it('deve exibir indicador enquanto carrega as categorias', () => {
  cy.intercept('GET', 'http://localhost:8080/api/categorias', {
    statusCode: 200,
    body: [],
    delay: 1000
  }).as('carregamentoLento');

  cy.reload();

  cy.contains('Carregando categorias...')
    .should('be.visible');

  cy.wait('@carregamentoLento');

  cy.contains('Carregando categorias...')
    .should('not.exist');
 });
 it('deve exibir mensagem quando os dados do cadastro forem inválidos', () => {
  cy.intercept('POST', 'http://localhost:8080/api/categorias', {
    statusCode: 400,
    body: {
      erros: {
        nome: 'O nome deve possuir pelo menos 3 caracteres.'
      }
    }
  }).as('dadosInvalidos');

  cy.contains('button', 'Nova categoria').click();

  cy.get('#nome').type('AB');

  cy.contains('button', 'Cadastrar').click();

  cy.wait('@dadosInvalidos');

  cy.get('[role="alert"]')
    .should('be.visible')
    .and('contain', 'O nome deve possuir pelo menos 3 caracteres.');
 });
});
