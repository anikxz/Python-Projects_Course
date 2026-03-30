from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.CategoryListView.as_view()),
    path('courses/', views.CourseListView.as_view()),
    path('courses/<int:pk>/', views.CourseDetailView.as_view()),
    path('courses/<int:pk>/enroll/', views.EnrollView.as_view()),
    path('my-enrollments/', views.MyEnrollmentsView.as_view()),
    path('instructor/courses/', views.InstructorCoursesView.as_view()),
    path('dashboard/', views.DashboardView.as_view()),
]
