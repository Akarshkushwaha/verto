"""Smoke test for Verto: this loop should be flagged as an N+1 query."""


def report(db, users):
    for u in users:
        orders = db.query(Order).filter(Order.user_id == u.id).all()
        print(u.id, len(orders))
# re-run 05:52
# re-run 2
# re-run 3
# re-run 4
