from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Count
from .models import Category, Course, Enrollment
from .serializers import CategorySerializer, CourseListSerializer, CourseCreateSerializer, EnrollmentSerializer
from apps.authentication.models import User

class CategoryListView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get(self, request):
        categories = Category.objects.annotate(num_courses=Count('courses')).order_by('name')
        return Response(CategorySerializer(categories, many=True).data)

    def post(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = CategorySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CourseListView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get(self, request):
        courses = Course.objects.filter(is_published=True).select_related('instructor', 'category')
        search = request.query_params.get('search', '')
        category = request.query_params.get('category', '')
        if search:
            courses = courses.filter(title__icontains=search) | courses.filter(instructor__username__icontains=search)
        if category:
            courses = courses.filter(category__id=category)
        return Response(CourseListSerializer(courses, many=True).data)

    def post(self, request):
        if request.user.role not in ('admin', 'instructor'):
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = CourseCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(instructor=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CourseDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_course(self, pk):
        try:
            return Course.objects.select_related('instructor', 'category').get(pk=pk)
        except Course.DoesNotExist:
            return None

    def get(self, request, pk):
        course = self.get_course(pk)
        if not course:
            return Response({'error': 'Course not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(CourseListSerializer(course).data)

    def put(self, request, pk):
        course = self.get_course(pk)
        if not course:
            return Response({'error': 'Course not found.'}, status=status.HTTP_404_NOT_FOUND)
        if request.user.role != 'admin' and course.instructor != request.user:
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = CourseCreateSerializer(course, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(CourseListSerializer(course).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        course = self.get_course(pk)
        if not course:
            return Response({'error': 'Course not found.'}, status=status.HTTP_404_NOT_FOUND)
        if request.user.role != 'admin' and course.instructor != request.user:
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        course.delete()
        return Response({'message': 'Course deleted.'}, status=status.HTTP_204_NO_CONTENT)

class EnrollView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'student':
            return Response({'error': 'Only students can enroll.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            course = Course.objects.get(pk=pk, is_published=True)
        except Course.DoesNotExist:
            return Response({'error': 'Course not found.'}, status=status.HTTP_404_NOT_FOUND)
        if Enrollment.objects.filter(student=request.user, course=course).exists():
            return Response({'error': 'Already enrolled.'}, status=status.HTTP_400_BAD_REQUEST)
        enrollment = Enrollment.objects.create(student=request.user, course=course)
        return Response(EnrollmentSerializer(enrollment).data, status=status.HTTP_201_CREATED)

class MyEnrollmentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        enrollments = Enrollment.objects.filter(student=request.user).select_related('course', 'course__instructor', 'course__category')
        return Response(EnrollmentSerializer(enrollments, many=True).data)

class InstructorCoursesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role not in ('instructor', 'admin'):
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        courses = Course.objects.filter(instructor=request.user).select_related('category')
        return Response(CourseListSerializer(courses, many=True).data)

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role == 'admin':
            total_users = User.objects.count()
            total_courses = Course.objects.count()
            total_enrollments = Enrollment.objects.count()
            role_counts = {
                'admin': User.objects.filter(role='admin').count(),
                'instructor': User.objects.filter(role='instructor').count(),
                'student': User.objects.filter(role='student').count(),
            }
            recent_enrollments = Enrollment.objects.select_related('student', 'course').order_by('-enrolled_at')[:5]
            return Response({
                'role': 'admin',
                'total_users': total_users,
                'total_courses': total_courses,
                'total_enrollments': total_enrollments,
                'role_counts': role_counts,
                'recent_enrollments': [
                    {'student': e.student.username, 'course': e.course.title, 'date': e.enrolled_at}
                    for e in recent_enrollments
                ],
            })
        elif request.user.role == 'instructor':
            my_courses = Course.objects.filter(instructor=request.user)
            total_students = Enrollment.objects.filter(course__instructor=request.user).values('student').distinct().count()
            return Response({
                'role': 'instructor',
                'total_courses': my_courses.count(),
                'total_students': total_students,
                'published_courses': my_courses.filter(is_published=True).count(),
            })
        else:
            enrolled = Enrollment.objects.filter(student=request.user).count()
            available = Course.objects.filter(is_published=True).count()
            return Response({
                'role': 'student',
                'enrolled_courses': enrolled,
                'available_courses': available,
            })
