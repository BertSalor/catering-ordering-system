from django.contrib import admin
from packages.models import Category, CateringPackage, MenuItem


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'created_at')
    search_fields = ('name',)


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 1


@admin.register(CateringPackage)
class CateringPackageAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'guest_capacity', 'status', 'created_at')
    list_filter = ('status', 'category')
    search_fields = ('name', 'description')
    inlines = [MenuItemInline]


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'package', 'category', 'status')
    list_filter = ('status', 'category')
    search_fields = ('name',)
