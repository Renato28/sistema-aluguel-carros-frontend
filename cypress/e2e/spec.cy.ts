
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
  cy.get('body').then(($body) => {
  cy.log('Conteúdo da página: ' + $body.text());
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
