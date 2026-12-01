from datetime import UTC, datetime
from uuid import uuid4


def build_payment_succeeded_event(
    payment_id: str,
    order_id: str,
    user_id: str,
    amount: str,
):
    event = {
        'event_id': str(uuid4()),
        'created_at': datetime.now(UTC).isoformat(),
        'payment_id': payment_id,
        'order_id': order_id,
        'status': 'succeeded',
        'amount': amount,
        'user_id': user_id
    }
    return event