const games = [
  {
    _id: 'game-1',
    title: 'Example PC Game',
    url: 'https://youtu.be/abc123',
    url1: 'https://dropbox.com/example?dl=0',
    description: 'First detail\nSecond detail'
  }
];

const videos = [
  {
    _id: 'video-1',
    soccermatch: 'Example Match',
    videourl: 'https://www.youtube.com/watch?v=xyz789',
    torrentdownloadlink: 'https://dropbox.com/match?dl=0',
    description: 'Match highlights'
  }
];

describe('PC Game Sport Video', () => {
  beforeEach(() => {
    cy.intercept('POST', '**/api/videos', { statusCode: 200, body: games }).as('games');
    cy.intercept('POST', '**/api/torrentfiles', { statusCode: 200, body: videos }).as('videos');
    cy.visit('/');
  });

  it('redirects home to the PC game list and renders its content', () => {
    cy.wait('@games');
    cy.location('pathname').should('eq', '/pcgame');
    cy.contains('h2', 'PC Game List').should('be.visible');
    cy.get('[data-testid="game-card-game-1"]').within(() => {
      cy.contains('Example PC Game').should('be.visible');
      cy.contains('First detail').should('be.visible');
      cy.get('[data-testid="dropbox-link-game-1"]')
        .should('have.attr', 'href', 'https://dropbox.com/example?dl=1');
      cy.get('[data-testid="magnet-link-game-1"]')
        .should('have.attr', 'href', 'https://dropbox.com/example?dl=0');
    });
  });

  it('plays a PC game when its thumbnail is selected', () => {
    cy.wait('@games');
    cy.get('[data-testid="game-card-game-1"] .thumbnail-wrapper').click();
    cy.get('[data-testid="youtube-player-game-1"]')
      .should('have.attr', 'src')
      .and('include', '/embed/abc123');
  });

  it('navigates to sport videos and renders match content', () => {
    cy.wait('@games');
    cy.get('.nav-btn').contains('Sport Video').click();
    cy.wait('@videos');
    cy.location('pathname').should('eq', '/sportvideo');
    cy.contains('h2', 'Sport Video List').should('be.visible');
    cy.get('[data-testid="video-card-video-1"]').within(() => {
      cy.contains('Example Match').should('be.visible');
      cy.get('[data-testid="dropbox-link-video-1"]')
        .should('have.attr', 'href', 'https://dropbox.com/match?dl=1');
    });
  });
});
