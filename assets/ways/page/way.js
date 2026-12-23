// page: nothing to run. The moments of its preview are its parts.
Way.define('page', root => ({ show(k, smooth) { const to = k ? Way.$$('article', root).concat(Way.$('.where'))[k - 1] || root : null; scrollTo({ top: to ? scrollY + to.getBoundingClientRect().top : 0, behavior: smooth ? 'smooth' : 'instant' }); } }));
