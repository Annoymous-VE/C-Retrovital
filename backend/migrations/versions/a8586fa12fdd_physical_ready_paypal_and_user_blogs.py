"""physical_ready_paypal_and_user_blogs"""

from alembic import op
import sqlalchemy as sa

revision = 'a8586fa12fdd'
down_revision = '301af16c0851'
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table('articles', schema=None) as batch_op:
        batch_op.add_column(sa.Column('author_user_id', sa.Integer(), nullable=True))
        batch_op.add_column(
            sa.Column('moderation_status', sa.String(length=30), nullable=False, server_default='published')
        )
        batch_op.create_index(batch_op.f('ix_articles_author_user_id'), ['author_user_id'], unique=False)
        batch_op.create_foreign_key('fk_articles_author_user_id', 'users', ['author_user_id'], ['id'])

    with op.batch_alter_table('ebooks', schema=None) as batch_op:
        batch_op.add_column(
            sa.Column('product_type', sa.String(length=30), nullable=False, server_default='digital')
        )
        batch_op.add_column(sa.Column('sku', sa.String(length=80), nullable=True))
        batch_op.add_column(sa.Column('stock_quantity', sa.Integer(), nullable=True))
        batch_op.add_column(
            sa.Column('requires_shipping', sa.Boolean(), nullable=False, server_default=sa.false())
        )
        batch_op.add_column(
            sa.Column('impact_allocation_type', sa.String(length=50), nullable=False, server_default='none')
        )
        batch_op.add_column(
            sa.Column('funded_units_per_sale', sa.Integer(), nullable=False, server_default='0')
        )
        batch_op.create_unique_constraint('uq_ebooks_sku', ['sku'])

    with op.batch_alter_table('order_items', schema=None) as batch_op:
        batch_op.add_column(
            sa.Column('funded_units', sa.Integer(), nullable=False, server_default='0')
        )

    with op.batch_alter_table('orders', schema=None) as batch_op:
        batch_op.add_column(
            sa.Column('payment_provider', sa.String(length=30), nullable=False, server_default='stripe')
        )
        batch_op.add_column(sa.Column('external_transaction_id', sa.String(length=255), nullable=True))
        batch_op.add_column(sa.Column('shipping_address_json', sa.Text(), nullable=True))

    with op.batch_alter_table('webhook_events', schema=None) as batch_op:
        batch_op.add_column(
            sa.Column('provider', sa.String(length=30), nullable=False, server_default='stripe')
        )
        batch_op.add_column(
            sa.Column('external_event_id', sa.String(length=255), nullable=False, server_default='')
        )

    op.execute("UPDATE webhook_events SET external_event_id = stripe_event_id")

    with op.batch_alter_table('webhook_events', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_webhook_events_stripe_event_id'))
        batch_op.create_index(batch_op.f('ix_webhook_events_external_event_id'), ['external_event_id'], unique=False)
        batch_op.create_unique_constraint('uq_webhook_provider_event', ['provider', 'external_event_id'])
        batch_op.drop_column('stripe_event_id')


def downgrade() -> None:
    with op.batch_alter_table('webhook_events', schema=None) as batch_op:
        batch_op.add_column(sa.Column('stripe_event_id', sa.VARCHAR(length=255), nullable=False, server_default=''))
        batch_op.drop_constraint('uq_webhook_provider_event', type_='unique')
        batch_op.drop_index(batch_op.f('ix_webhook_events_external_event_id'))
        batch_op.create_index(batch_op.f('ix_webhook_events_stripe_event_id'), ['stripe_event_id'], unique=1)
        batch_op.drop_column('external_event_id')
        batch_op.drop_column('provider')

    with op.batch_alter_table('orders', schema=None) as batch_op:
        batch_op.drop_column('shipping_address_json')
        batch_op.drop_column('external_transaction_id')
        batch_op.drop_column('payment_provider')

    with op.batch_alter_table('order_items', schema=None) as batch_op:
        batch_op.drop_column('funded_units')

    with op.batch_alter_table('ebooks', schema=None) as batch_op:
        batch_op.drop_constraint('uq_ebooks_sku', type_='unique')
        batch_op.drop_column('funded_units_per_sale')
        batch_op.drop_column('impact_allocation_type')
        batch_op.drop_column('requires_shipping')
        batch_op.drop_column('stock_quantity')
        batch_op.drop_column('sku')
        batch_op.drop_column('product_type')

    with op.batch_alter_table('articles', schema=None) as batch_op:
        batch_op.drop_constraint('fk_articles_author_user_id', type_='foreignkey')
        batch_op.drop_index(batch_op.f('ix_articles_author_user_id'))
        batch_op.drop_column('moderation_status')
        batch_op.drop_column('author_user_id')
