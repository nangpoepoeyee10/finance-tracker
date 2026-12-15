use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection("mysql", ConnectionConfig::new("mysql://root@127.0.0.1/finance_tracker"))
        .apply_env(env);

    if env.get::<String>("APP_ENV").as_deref() == Some("testing") {
        let test_url = env
            .get::<String>("TEST_DATABASE_URL")
            .or_else(|| env.get::<String>("DATABASE_URL").map(append_test_suffix))
            .unwrap_or_else(|| "mysql://root@127.0.0.1/finance_tracker_test".to_string());

        database.add_connection("mysql", ConnectionConfig::new(test_url));
    }

    database
}

fn append_test_suffix(url: String) -> String {
    match url.split_once('?') {
        Some((base, query)) if !base.ends_with("_test") => format!("{base}_test?{query}"),
        None if !url.ends_with("_test") => format!("{url}_test"),
        _ => url,
    }
}
