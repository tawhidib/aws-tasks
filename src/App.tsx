import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, Plus, PlusCircle, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import "./App.css";
import { Button } from "./components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "./components/ui/dialog";
import { Field, FieldGroup } from "./components/ui/field";
import { Input } from "./components/ui/input";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "./components/ui/item";
import { Label } from "./components/ui/label";
import { Textarea } from "./components/ui/textarea";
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
	const queryClient = useQueryClient();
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

	const [openCreateModal, setOpenCreateModal] = useState(false);
	const [newTask, setNewTask] = useState({
		title: "",
		description: "",
	});

	const createMutation = useMutation({
		mutationFn: () =>
			fetch(url, {
				method: "POST",
				body: JSON.stringify(newTask),
			}).then((res) => {
				if (!res.ok) {
					throw new Error(`Failed to create task: ${res.statusText}`);
				}
				return res.json();
			}),
	});

	const createTask = async () => {
		try {
			if (!newTask.title || !newTask.description) return;
			await createMutation.mutateAsync();
			setOpenCreateModal(false);
			setNewTask({
				title: "",
				description: "",
			});
			await queryClient.invalidateQueries({ queryKey: ["tasks"] });
		} catch (error) {
			console.log(error);
		}
	};

	const deleteMutation = useMutation({
		mutationFn: (ids: string[]) =>
			fetch(url, {
				method: "DELETE",
				body: JSON.stringify({ ids }),
			}).then((res) => {
				if (!res.ok) {
					throw new Error(`Failed to delete task: ${res.statusText}`);
				}
				return res.json();
			}),
	});

	const deleteTask = async (ids: string[]) => {
		try {
			await deleteMutation.mutateAsync(ids);
			await queryClient.invalidateQueries({ queryKey: ["tasks"] });
		} catch (error) {
			console.log(error);
		}
	};

	const patchMutation = useMutation({
		mutationFn: ({ ids, status }: { ids: string[]; status: boolean }) =>
			fetch(url, {
				method: "PATCH",
				body: JSON.stringify({ ids, status }),
			}).then((res) => {
				if (!res.ok) {
					throw new Error(`Failed to update task: ${res.statusText}`);
				}
				return res.json();
			}),
	});

	const updateTaskStatus = async (ids: string[], status: boolean) => {
		try {
			await patchMutation.mutateAsync({ ids, status });
			await queryClient.invalidateQueries({ queryKey: ["tasks"] });
		} catch (error) {
			console.log(error);
		}
	};

	const addNewTaskBtn = (disabled?: boolean) => {
		return (
			<div className="ms-auto">
				<Button
					size="lg"
					type="button"
					className="cursor-pointer"
					disabled={disabled}
					onClick={() => setOpenCreateModal(true)}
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

	if (tasks?.length === 0) {
		return null;
	}

	return (
		<main className="w-full mx-auto p-4 max-w-3xl">
			<div className="grid grid-cols-1 gap-10">
				{addNewTaskBtn()}
				<div className="grid grid-cols-1 gap-4">
					{tasks?.length ? (
						tasks.map((task: Task) => (
							<Item
								className={cn(task.completed && "bg-primary/10")}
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
									<Button
										disabled={patchMutation.isPending}
										onClick={() =>
											updateTaskStatus([task.pk], !task.completed)
										}
									>
										{patchMutation.isPending ? (
											<Loader2 className="animate-spin" />
										) : task.completed ? (
											<Undo2 />
										) : (
											<Check />
										)}
									</Button>
									<Button
										variant="destructive"
										disabled={deleteMutation.isPending}
										onClick={() => deleteTask([task.pk])}
									>
										{deleteMutation.isPending ? (
											<Loader2 className="animate-spin" />
										) : (
											<Trash2 />
										)}
									</Button>
								</ItemActions>
							</Item>
						))
					) : (
						<div>No tasks found</div>
					)}
				</div>
			</div>

			<Dialog open={openCreateModal} onOpenChange={setOpenCreateModal}>
				<DialogContent
					className="sm:max-w-sm"
					render={
						<form
							onSubmit={(e) => {
								e.preventDefault();
								createTask();
							}}
						/>
					}
				>
					<DialogHeader>
						<DialogTitle className="text-center">
							Add a New Task
						</DialogTitle>
					</DialogHeader>
					<FieldGroup>
						<Field>
							<Label htmlFor="title">Title</Label>
							<Input
								id="title"
								name="title"
								placeholder="Task title"
								value={newTask.title}
								onChange={(e) =>
									setNewTask({ ...newTask, title: e.target.value })
								}
								required
							/>
						</Field>
						<Field>
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								name="description"
								placeholder="Task description"
								value={newTask.description}
								onChange={(e) =>
									setNewTask({
										...newTask,
										description: e.target.value,
									})
								}
								required
							/>
						</Field>
					</FieldGroup>
					<DialogFooter>
						<DialogClose
							render={
								<Button
									type="button"
									className="cursor-pointer"
									variant="outline"
								>
									Close
								</Button>
							}
						/>
						<Button type="submit" className="cursor-pointer">
							<Plus /> Add
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</main>
	);
}

export default App;
