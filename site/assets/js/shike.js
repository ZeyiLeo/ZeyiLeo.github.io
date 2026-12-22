(() => {
  'use strict';

  const demo = document.querySelector('[data-shike]');
  if (!demo) return;

  const localDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const date = new Date();
  const formatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });
  const today = localDate(date);
  const tomorrow = localDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1));
  const tasks = [
    { id: 1, title: 'Submit a reading response', course: 'Design Studio', due: today, priority: 'High', done: false },
    { id: 2, title: 'Review the lecture notes', course: 'Quantitative Methods', due: today, priority: 'Normal', done: false },
    { id: 3, title: 'Outline a scene analysis', course: 'Film & Society', due: tomorrow, priority: 'Low', done: false }
  ];
  const priority = { High: 0, Normal: 1, Low: 2 };
  const list = demo.querySelector('[data-shike-list]');
  const summary = demo.querySelector('[data-shike-summary]');
  const form = demo.querySelector('[data-shike-form]');
  const fields = form.elements;
  const heading = demo.querySelector('[data-form-title]');
  const submit = demo.querySelector('[data-shike-submit]');
  const cancel = demo.querySelector('[data-shike-cancel]');
  const viewButtons = [...demo.querySelectorAll('[data-task-view]')];
  let view = 'today';
  let selected = null;
  let nextId = 4;

  function render(message = '') {
    const visible = tasks.filter(task => view === 'all' || task.due <= today)
      .sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due) || priority[a.priority] - priority[b.priority]);
    list.replaceChildren();
    visible.forEach(task => {
      const row = document.createElement('li');
      row.className = 'shike-task';
      row.dataset.task = task.id;
      row.innerHTML = '<label><input type="checkbox"><span></span></label><p></p><button class="text-link" type="button">Edit</button>';
      const checkbox = row.querySelector('input');
      checkbox.checked = task.done;
      row.querySelector('span').textContent = task.title;
      const due = formatter.format(new Date(`${task.due}T12:00:00`));
      row.querySelector('p').textContent = `${task.course} · ${due} · ${task.priority} priority`;
      const edit = row.querySelector('button');
      edit.setAttribute('aria-label', `Edit ${task.title}`);
      edit.addEventListener('click', () => editTask(task));
      checkbox.addEventListener('change', () => {
        task.done = checkbox.checked;
        render(task.done ? 'Task completed.' : 'Task reopened.');
        list.querySelector(`[data-task="${task.id}"] input`).focus();
      });
      list.append(row);
    });
    const complete = visible.filter(task => task.done).length;
    const progress = visible.length ? `${complete} of ${visible.length} complete.` : 'No tasks in this view.';
    summary.textContent = message ? `${message} ${progress}` : progress;
  }

  function resetForm() {
    selected = null;
    form.reset();
    fields.due.value = today;
    heading.textContent = 'Add a sample task';
    submit.textContent = 'Add task';
    cancel.hidden = true;
  }

  function editTask(task) {
    selected = task;
    fields.title.value = task.title;
    fields.course.value = task.course;
    fields.due.value = task.due;
    fields.priority.value = task.priority;
    heading.textContent = 'Edit sample task';
    submit.textContent = 'Save changes';
    cancel.hidden = false;
    fields.title.focus();
  }

  viewButtons.forEach(button => button.addEventListener('click', () => {
    view = button.dataset.taskView;
    demo.querySelector('#shike-today').textContent = button.textContent;
    viewButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    const title = fields.title.value.trim();
    if (!title) {
      fields.title.setCustomValidity('Enter a sample task name.');
      fields.title.reportValidity();
      return;
    }

    const values = { title, course: fields.course.value, due: fields.due.value, priority: fields.priority.value };
    const editing = Boolean(selected);
    if (selected) Object.assign(selected, values);
    else tasks.push({ id: nextId++, ...values, done: false });

    const action = editing ? 'Task updated.' : 'Task added.';
    const later = view === 'today' && values.due > today ? ' Open All tasks to see it.' : '';
    resetForm();
    render(action + later);
    fields.title.focus();
  });

  fields.title.addEventListener('input', () => fields.title.setCustomValidity(''));
  cancel.addEventListener('click', () => {
    const task = selected;
    resetForm();
    (list.querySelector(`[data-task="${task.id}"] button`) || fields.title).focus();
  });

  resetForm();
  demo.querySelector('[data-shike-date]').textContent = formatter.format(date);
  demo.querySelector('[data-shike-workspace]').hidden = false;
  render();
})();
