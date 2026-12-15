use laravel::http::Download;
use laravel::prelude::*;

use crate::http::handlers::transactions::{TransactionFilters, filtered_query};
use crate::models::{Transaction, TransactionKind, User};

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<TransactionFilters>,
) -> laravel::Result<Download> {
    let (query, _) = filtered_query(user.id, &filters);

    let rows = query
        .order_by(Transaction::transacted_on.desc())
        .order_by(Transaction::id.desc())
        .get()
        .await?;

    // Leading UTF-8 BOM lets Excel open Myanmar Unicode text cleanly...
    let mut csv = String::from("\u{FEFF}Date,Type,Wallet,Currency,Category,Amount,Note\n");

    for tx in rows {
        let kind = match tx.kind {
            TransactionKind::Income => "income",
            TransactionKind::Expense => "expense",
        };
        let category = tx.category.as_ref().map(|c| c.name.as_str()).unwrap_or("Uncategorized");
        let note = tx.note.as_deref().unwrap_or("");
        let amount = tx.amount.with_scale(2).to_string();

        csv.push_str(&format!(
            "{},{},{},{},{},{},{}\n",
            tx.transacted_on,
            kind,
            escape_csv_cell(&tx.wallet.name),
            tx.wallet.currency.code(),
            escape_csv_cell(category),
            amount,
            escape_csv_cell(note),
        ));
    }

    let filename = match (filters.from, filters.to) {
        (Some(from), Some(to)) => format!("transactions-{from}-to-{to}.csv"),
        (Some(from), None) => format!("transactions-from-{from}.csv"),
        (None, Some(to)) => format!("transactions-until-{to}.csv"),
        (None, None) => format!("transactions-{}.csv", laravel::time::today()),
    };

    Ok(Download::new(filename, csv))
}

fn escape_csv_cell(value: &str) -> String {
    let sanitized = if value.starts_with(['=', '+', '-', '@', '\t']) {
        format!("'{value}")
    } else {
        value.to_owned()
    };

    if sanitized.contains([',', '"', '\n', '\r']) {
        format!("\"{}\"", sanitized.replace('"', "\"\""))
    } else {
        sanitized
    }
}
