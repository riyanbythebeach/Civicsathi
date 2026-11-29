from flask import Blueprint, jsonify, g
from data import supabase_repo as repo

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.get("")
def dashboard():
    stats = repo.get_dashboard_stats(g.current_user)
    return jsonify(success=True, **stats)
