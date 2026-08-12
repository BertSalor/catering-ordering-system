"""
Centralized DRF exception handler.
Ensures every error response follows the same structured shape:
{ "success": false, "message": "...", "errors": {...} }
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        errors = response.data if isinstance(response.data, dict) else {'detail': response.data}
        message = errors.get('detail') if isinstance(errors, dict) and 'detail' in errors else 'Request failed.'
        response.data = {
            'success': False,
            'message': str(message) if message else 'Request failed.',
            'errors': errors,
        }
        return response

    # Unhandled exception - never leak stack traces to the client
    return Response(
        {
            'success': False,
            'message': 'An unexpected server error occurred.',
            'errors': {},
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
