"""per-installation LLM provider, model and encrypted API key

Revision ID: c4d82a6b1e77
Revises: b3c91d2e4f10
Create Date: 2026-12-23 12:00:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = 'c4d82a6b1e77'
down_revision: Union[str, Sequence[str], None] = 'b3c91d2e4f10'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('user_installations', sa.Column('llm_provider', sa.String(), nullable=True))
    op.add_column('user_installations', sa.Column('llm_model', sa.String(), nullable=True))
    op.add_column('user_installations', sa.Column('llm_api_key', sa.String(), nullable=True))


def downgrade() -> None:
    op.drop_column('user_installations', 'llm_api_key')
    op.drop_column('user_installations', 'llm_model')
    op.drop_column('user_installations', 'llm_provider')
