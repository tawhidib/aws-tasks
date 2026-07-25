import { useQuery } from "@tanstack/react-query";
import { Check, PlusCircle, Trash2, Undo2 } from "lucide-react";
import "./App.css";
import { Button } from "./components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "./components/ui/item";
import { cn } from "./lib/utils";

interface Task {
	pk: string;
	title: string;
	description: string;
	completed: boolean;
}

const url =
	"https://kkemjjtzapmmbhhkzrsso6odum0hlgng.lambda-url.ap-southeast-1.on.aws/";

function App() {
	const { data, isLoading } = useQuery({
		queryKey: ["tasks"],
		queryFn: () =>
			fetch(url).then((res) => {
				if (!res.ok) {
					throw new Error(`Failed to fetch tasks: ${res.statusText}`);
				}
				return res.json();
			}),
		throwOnError: true,
	});

	const tasks = data?.data as Task[] | undefined;

	const addNewTaskBtn = (disabled?: boolean) => {
		return (
			<div className="ms-auto">
				<Button
					size="lg"
					type="button"
					className="cursor-pointer"
					disabled={disabled}
				>
					<PlusCircle />
					Add New Task
				</Button>
			</div>
		);
	};

	if (isLoading) {
		return (
			<main className="w-full mx-auto p-4 max-w-3xl">
				<div className="grid grid-cols-1 gap-10">
					{addNewTaskBtn(true)}
					<div className="grid grid-cols-1 gap-4">
						{[1, 2, 3].map((i) => (
							<div
								key={i}
								className="animate-pulse rounded-lg border border-border p-4 flex justify-between items-center bg-card"
							>
								<div className="flex-1 space-y-3 py-1">
									<div className="h-4 bg-muted rounded w-2/5"></div>
									<div className="h-3 bg-muted rounded w-3/5"></div>
								</div>
								<div className="w-16 h-8 bg-muted rounded ml-4"></div>
							</div>
						))}
					</div>
				</div>
			</main>
		);
	}

	if (tasks.length === 0) {
	}

	return (
		<main className="w-full mx-auto p-4 max-w-3xl">
			<div className="grid grid-cols-1 gap-10">
				{addNewTaskBtn()}
				<div className="grid grid-cols-1 gap-4">
					{tasks?.length ? (
						tasks.map((task: Task) => (
							<Item
								className={task.completed && "bg-primary/10"}
								key={task.pk}
								variant="muted"
							>
								<ItemContent>
									<ItemTitle
										className={cn(
											"line-clamp-1",
											task.completed && "line-through text-gray",
										)}
									>
										{task.title}
									</ItemTitle>
									<ItemDescription
										className={cn(
											"line-clamp-1",
											task.completed && "line-through text-gray",
										)}
									>
										{task.description}
									</ItemDescription>
								</ItemContent>
								<ItemActions>
									<Button>
										{task.completed ? <Undo2 /> : <Check />}
									</Button>
									<Button variant="destructive">
										<Trash2 />
									</Button>
								</ItemActions>
							</Item>
						))
					) : (
						<div>No tasks found</div>
					)}
				</div>
			</div>
		</main>
	);
}

export default App;
