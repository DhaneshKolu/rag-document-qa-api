from app.core.config import get_settings


_FIELD_ALIASES = {
	"GROQ_API_KEY": "llm_api_key",
	"MODEL_NAME": "llm_model_name",
	"TEMPERATURE": "llm_temperature",
	"DB_NAME": "database_name",
	"DB_USER": "database_user",
	"DB_PASSWORD": "database_password",
	"DB_HOST": "database_host",
	"DB_PORT": "database_port",
	"DB_CONNECT_TIMEOUT": "database_connect_timeout",
	"MAX_CONTENTS_CHARS": "max_context_chars",
	"TOP_K": "retrieval_top_k",
	"RETIRES": "llm_retries",
}


def __getattr__(name: str):
	settings = get_settings()
	field_name = _FIELD_ALIASES.get(name, name.lower())
	if hasattr(settings, field_name):
		return getattr(settings, field_name)
	raise AttributeError(f"module 'app.config' has no attribute '{name}'")


def __dir__():
	settings = get_settings()
	return sorted(set(globals()) | set(_FIELD_ALIASES) | set(settings.model_fields))