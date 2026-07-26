"""
Shared rate limiter instance. Lives in its own module (not main.py) so
routers can import it without creating a circular import with main.py.
"""
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
