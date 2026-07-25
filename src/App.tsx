import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, Pencil, Plus, PlusCircle, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import "./App.css";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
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
	ItemMedia,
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

	const [openUpdateModal, setOpenUpdateModal] = useState(false);
	const [taskToUpdate, setTaskToUpdate] = useState<Task | null>(null);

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

	const updateMutation = useMutation({
		mutationFn: (task: Task) =>
			fetch(url, {
				method: "PUT",
				body: JSON.stringify(task),
			}).then((res) => {
				if (!res.ok) {
					throw new Error(`Failed to update task: ${res.statusText}`);
				}
				return res.json();
			}),
	});

	const updateTask = async () => {
		try {
			if (!taskToUpdate || !taskToUpdate.title || !taskToUpdate.description) return;
			await updateMutation.mutateAsync(taskToUpdate);
			setOpenUpdateModal(false);
			setTaskToUpdate(null);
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
			setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
			await queryClient.invalidateQueries({ queryKey: ["tasks"] });
		} catch (error) {
			console.log(error);
		} finally {
			setBulkAction(null);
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
			setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
			await queryClient.invalidateQueries({ queryKey: ["tasks"] });
		} catch (error) {
			console.log(error);
		} finally {
			setBulkAction(null);
		}
	};

	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const [bulkAction, setBulkAction] = useState<"delete" | "complete" | "incomplete" | null>(null);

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

	const allTaskIds = tasks?.map((t) => t.pk) || [];
	const isAllSelected = allTaskIds.length > 0 && selectedIds.length === allTaskIds.length;
	const isSomeSelected = selectedIds.length > 0 && selectedIds.length < allTaskIds.length;

	const handleSelectAll = () => {
		if (isAllSelected) {
			setSelectedIds([]);
		} else {
			setSelectedIds(allTaskIds);
		}
	};

	const isAnyMutationPending = deleteMutation.isPending || patchMutation.isPending;
	const isBulkDeleting = deleteMutation.isPending && bulkAction === "delete";
	const isBulkUpdatingCompleted = patchMutation.isPending && bulkAction === "complete";
	const isBulkUpdatingIncomplete = patchMutation.isPending && bulkAction === "incomplete";

	return (
		<main className="w-full mx-auto p-4 max-w-3xl">
			<div className="grid grid-cols-1 gap-10">
				{addNewTaskBtn()}
				<div className="grid grid-cols-1 gap-4">
					{tasks && tasks.length > 0 && (
						<div className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/40 backdrop-blur-sm transition-all duration-200">
							<div className="flex items-center gap-3">
								<Checkbox
									id="select-all"
									className="cursor-pointer"
									checked={isAllSelected}
									indeterminate={isSomeSelected}
									disabled={isAnyMutationPending}
									onCheckedChange={() => {
										handleSelectAll();
									}}
								/>
								<Label
									htmlFor="select-all"
									className="text-sm font-medium text-muted-foreground select-none cursor-pointer"
								>
									{selectedIds.length > 0
										? `${selectedIds.length} of ${tasks.length} selected`
										: "Select All Tasks"}
								</Label>
							</div>

							{selectedIds.length > 0 && (
								<div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
									<Button
										size="sm"
										variant="outline"
										disabled={isAnyMutationPending}
										onClick={() => {
											setBulkAction("complete");
											updateTaskStatus(selectedIds, true);
										}}
										className="cursor-pointer text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 gap-1.5"
									>
										{isBulkUpdatingCompleted ? (
											<Loader2 className="animate-spin size-3.5" />
										) : (
											<Check className="size-3.5" />
										)}
										<span className="hidden sm:inline">Mark Completed</span>
									</Button>
									<Button
										size="sm"
										variant="outline"
										disabled={isAnyMutationPending}
										onClick={() => {
											setBulkAction("incomplete");
											updateTaskStatus(selectedIds, false);
										}}
										className="cursor-pointer text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/20 gap-1.5"
									>
										{isBulkUpdatingIncomplete ? (
											<Loader2 className="animate-spin size-3.5" />
										) : (
											<Undo2 className="size-3.5" />
										)}
										<span className="hidden sm:inline">Mark Incomplete</span>
									</Button>
									<Button
										size="sm"
										variant="destructive"
										disabled={isAnyMutationPending}
										onClick={() => {
											setBulkAction("delete");
											deleteTask(selectedIds);
										}}
										className="cursor-pointer gap-1.5"
									>
										{isBulkDeleting ? (
											<Loader2 className="animate-spin size-3.5" />
										) : (
											<Trash2 className="size-3.5" />
										)}
										<span className="hidden sm:inline">Delete Selected</span>
									</Button>
								</div>
							)}
						</div>
					)}

					{tasks?.length ? (
						tasks.map((task: Task) => {
							const isActionsDisabled =
								(patchMutation.isPending &&
									patchMutation.variables?.ids.includes(task.pk)) ||
								(deleteMutation.isPending &&
									deleteMutation.variables?.includes(task.pk)) ||
								(updateMutation.isPending &&
									updateMutation.variables?.pk === task.pk);
							const isDeleting =
								deleteMutation.isPending &&
								deleteMutation.variables?.includes(task.pk) &&
								deleteMutation.variables?.length === 1;
							const isUpdating =
								patchMutation.isPending &&
								patchMutation.variables?.ids.includes(task.pk) &&
								patchMutation.variables?.ids.length === 1;

							return (
								<Item
									className={cn(task.completed && "bg-primary/10")}
									key={task.pk}
									variant="muted"
								>
									<ItemMedia>
										<Checkbox
											className="cursor-pointer"
											checked={selectedIds.includes(task.pk)}
											disabled={isActionsDisabled}
											onClick={(e) => {
												e.stopPropagation();
												if (selectedIds.includes(task.pk)) {
													setSelectedIds(
														selectedIds.filter(
															(id) => id !== task.pk,
														),
													);
												} else {
													setSelectedIds([
														...selectedIds,
														task.pk,
													]);
												}
											}}
										/>
									</ItemMedia>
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
											disabled={isActionsDisabled}
											onClick={(e) => {
												e.stopPropagation();
												setTaskToUpdate(task);
												setOpenUpdateModal(true);
											}}
										>
											{updateMutation.isPending && updateMutation.variables?.pk === task.pk ? (
												<Loader2 className="animate-spin" />
											) : (
												<Pencil className="size-4" />
											)}
										</Button>
										<Button
											disabled={isActionsDisabled}
											onClick={(e) => {
												e.stopPropagation();
												updateTaskStatus(
													[task.pk],
													!task.completed,
												);
											}}
										>
											{isUpdating ? (
												<Loader2 className="animate-spin" />
											) : task.completed ? (
												<Undo2 />
											) : (
												<Check />
											)}
										</Button>
										<Button
											variant="destructive"
											disabled={isActionsDisabled}
											onClick={(e) => {
												e.stopPropagation();
												deleteTask([task.pk]);
											}}
										>
											{isDeleting ? (
												<Loader2 className="animate-spin" />
											) : (
												<Trash2 />
											)}
										</Button>
									</ItemActions>
								</Item>
							);
						})
					) : (
						<div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border bg-card/30">
							<p className="text-lg font-medium text-muted-foreground">No tasks found</p>
							<p className="text-sm text-muted-foreground/75 mt-1">Get started by creating a new task.</p>
						</div>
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

			<Dialog open={openUpdateModal} onOpenChange={setOpenUpdateModal}>
				<DialogContent
					className="sm:max-w-sm"
					render={
						<form
							onSubmit={(e) => {
								e.preventDefault();
								updateTask();
							}}
						/>
					}
				>
					<DialogHeader>
						<DialogTitle className="text-center">
							Update Task
						</DialogTitle>
					</DialogHeader>
					{taskToUpdate && (
						<FieldGroup>
							<Field>
								<Label htmlFor="edit-title">Title</Label>
								<Input
									id="edit-title"
									name="title"
									placeholder="Task title"
									value={taskToUpdate.title}
									onChange={(e) =>
										setTaskToUpdate({ ...taskToUpdate, title: e.target.value })
									}
									required
								/>
							</Field>
							<Field>
								<Label htmlFor="edit-description">Description</Label>
								<Textarea
									id="edit-description"
									name="description"
									placeholder="Task description"
									value={taskToUpdate.description}
									onChange={(e) =>
										setTaskToUpdate({
											...taskToUpdate,
											description: e.target.value,
										})
									}
									required
								/>
							</Field>
							<Field orientation="horizontal">
								<Checkbox
									id="edit-completed"
									className="cursor-pointer"
									checked={taskToUpdate.completed}
									onCheckedChange={(checked) =>
										setTaskToUpdate({
											...taskToUpdate,
											completed: checked,
										})
									}
								/>
								<Label htmlFor="edit-completed" className="cursor-pointer select-none">
									Completed
								</Label>
							</Field>
						</FieldGroup>
					)}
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
						<Button type="submit" className="cursor-pointer" disabled={updateMutation.isPending}>
							{updateMutation.isPending ? (
								<Loader2 className="animate-spin size-4" />
							) : (
								<Check className="size-4" />
							)}
							Update
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</main>
	);
}

export default App;
