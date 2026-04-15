from marshmallow import Schema, fields, EXCLUDE

class StudentProjectSchema(Schema):
    class Meta:
        unknown = EXCLUDE
    
    id = fields.Int(dump_only=True)
    student_id = fields.Int(dump_only=True)
    title = fields.Str(required=True)
    description = fields.Str(required=True)
    tech_stack = fields.Str(required=True)
    # The link field is load_only, meaning it can be deserialized (written) but never serialized (read)
    link = fields.Str(load_only=True)
    
    # helper for tech stack to list conversion if needed
    def get_tech_stack_list(self, obj):
        return obj.tech_stack.split(',') if obj.tech_stack else []

student_project_schema = StudentProjectSchema()
student_projects_schema = StudentProjectSchema(many=True)
