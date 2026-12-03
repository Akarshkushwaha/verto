"""incidents table, verdict columns, per-installation check config

Revision ID: b3c91d2e4f10
Revises: 77f0fa4d4ea3
Create Date: 2026-12-04 12:00:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = 'b3c91d2e4f10'
down_revision: Union[str, Sequence[str], None] = '77f0fa4d4ea3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'incidents',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('installation_id', sa.String(), nullable=True),
        sa.Column('repo_name', sa.String(), nullable=True),
        sa.Column('config_key', sa.String(), nullable=True),
        sa.Column('severity', sa.String(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('safe_min', sa.Float(), nullable=True),
        sa.Column('safe_max', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_incidents_id'), 'incidents', ['id'], unique=False)
    op.create_index(op.f('ix_incidents_installation_id'), 'incidents', ['installation_id'], unique=False)
    op.create_index(op.f('ix_incidents_repo_name'), 'incidents', ['repo_name'], unique=False)
    op.create_index(op.f('ix_incidents_config_key'), 'incidents', ['config_key'], unique=False)

    op.add_column('deploy_checks', sa.Column('confidence_score', sa.Integer(), nullable=True))
    op.add_column('deploy_checks', sa.Column('summary_text', sa.Text(), nullable=True))
    op.add_column('user_installations', sa.Column('disabled_checks', sa.JSON(), nullable=True))
    # Results are always loaded by parent id (selectinload); index the foreign key.
    op.create_index(op.f('ix_check_results_deploy_check_id'), 'check_results', ['deploy_check_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_check_results_deploy_check_id'), table_name='check_results')
    op.drop_column('user_installations', 'disabled_checks')
    op.drop_column('deploy_checks', 'summary_text')
    op.drop_column('deploy_checks', 'confidence_score')
    op.drop_index(op.f('ix_incidents_config_key'), table_name='incidents')
    op.drop_index(op.f('ix_incidents_repo_name'), table_name='incidents')
    op.drop_index(op.f('ix_incidents_installation_id'), table_name='incidents')
    op.drop_index(op.f('ix_incidents_id'), table_name='incidents')
    op.drop_table('incidents')
