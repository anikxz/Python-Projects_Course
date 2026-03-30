from rest_framework import serializers
from .models import Category, Course, Enrollment
from apps.authentication.models import User

class CategorySerializer(serializers.ModelSerializer):
    course_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'course_count', 'created_at']

    def get_course_count(self, obj):
        return obj.courses.filter(is_published=True).count()

class InstructorSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']

class CourseListSerializer(serializers.ModelSerializer):
    instructor = InstructorSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), source='category', write_only=True, allow_null=True, required=False)
    enrollment_count = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor', 'category', 'category_id', 'price', 'thumbnail', 'is_published', 'enrollment_count', 'created_at']

    def get_enrollment_count(self, obj):
        return obj.enrollments.count()

class CourseCreateSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), source='category', allow_null=True, required=False)

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'category_id', 'price', 'thumbnail', 'is_published']

class EnrollmentSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    student_name = serializers.CharField(source='student.username', read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'course', 'student_name', 'enrolled_at']
