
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
    
    if choice == '1':
        name = input("Enter student name: ")
        if name in students:
            print("Student already exists.")
        else:
            students[name] = []
            print(f"{name} has been added successfully.")
            
    elif choice == "2":
            name = input("Enter student name: ")
            if name not in students:
                print("Student not found.")
            else:
                grade = float(input("Enter grade: "))
                students[name].append(grade)
                print("Grade added successfully.")
                
    elif choice == "3":
        name = input("Enter Student name:")
        if name not in students:
            print("Student not found.")
        else:
            print(f"{name}'s grades:", students[name])