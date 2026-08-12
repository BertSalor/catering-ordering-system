from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdmin(BasePermission):
    """Allows access only to users with role='admin' (or is_staff)."""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or getattr(user, 'role', None) == 'admin'))


class IsAdminOrReadOnly(BasePermission):
    """Anyone can read (list/retrieve); only admins can write."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or getattr(user, 'role', None) == 'admin'))


class IsOwnerOrAdmin(BasePermission):
    """Object-level: owner of the resource, or an admin, may access it."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.is_staff or getattr(user, 'role', None) == 'admin':
            return True
        owner = getattr(obj, 'customer', None) or getattr(obj, 'user', None)
        return owner == user
