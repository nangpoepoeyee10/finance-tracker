use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::Throttle;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{budgets, categories, dashboard, registrations, sessions, transactions, wallets, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/register", registrations::create);
        route
            .post("/register", registrations::store)
            .middleware(Throttle::per_minute(10).bucket("register"));

        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.get("/dashboard", dashboard::show);
        route.post("/logout", sessions::destroy);

        resource!(wallets::{index, store, update, destroy});
        resource!(categories::{index, store, update, destroy});
        resource!(transactions::{index, store, update, destroy});
        resource!(budgets::{index, store, update, destroy});
    });

    route.fallback(async || laravel::abort(404));
}
