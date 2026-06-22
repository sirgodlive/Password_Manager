
students ={}
print("=== Student Grade Manager ===")

while True:
    print("\noptions:")
    print("1. Add Student")
    print("2. Add Grade")
    print("3. View Student Grades")
    print("4. Calculate Average")
    print("5. Display All Students")
    print("6. Find Top Student")
    print("7. Exit")

    choice = input("Enter your choice (1-7): ")

    def add_student():
        name = input("Enter student name: ")
        if name in students:
            print("Student already exists.")
        else:
            students[name] = []
            print(f"{name} has been added successfully.")

    def add_grade():
        name = input("Enter student name: ")
        if name not in students:
            print("Student not found.")
        else:
            grade = float(input("Enter grade: "))
            if grade < 0 or grade > 100:
                print("Grade must be between 0 and 100.")
            else:
                students[name].append(grade)
                print("Grade added successfully.")

    def view_grades():
        name = input("Enter Student name:")
        if name not in students:
            print("Student not found.")
        else:
            print(f"{name}'s grades:", students[name])

    def calculate_average():
        name = input("Enter student name: ")
        if name not in students:
            print("Student not found.")
        else:
            if len(students[name]) == 0:
                print("No grades available to calculate average.")
            else:
                average = sum(students[name]) / len(students[name])
            print(f"{name}'s average grade: {average:.2f}")

    def display_all_students():
        if len(students) == 0:
            print("No students available.")
        else:
            print("All Students:")
            for name, grades in students.items():
                print(f" - {name}: {grades}")
                
    def find_top_student():
        if len(students) == 0:
            print("No students available.")
        else:
            top_student = []
            highest_average = 0
            for name, grades in students.items():
                if not grades:
                    continue
                average = sum(grades) / len(grades)
                if average > highest_average:
                    highest_average = average
                    top_student = [name]
                elif average == highest_average:
                    top_student.append(name)
            if top_student:
                print(f"Top students: {', '.join(top_student)} with average grade: {highest_average:.2f}")
            else:
                print("No valid grades available.")
    def exit_program():
        print("Exiting the program. Goodbye!")
        break