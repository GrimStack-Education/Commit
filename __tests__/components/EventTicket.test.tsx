import { fireEvent, render, screen } from '@testing-library/react-native';

import { EventTicket } from '../../src/components/EventTicket';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { event, now } from '../../test-fixtures/fixtures';

test('билет показывает отсчёт и кнопку «Пойду»', async () => {
  const onToggleGoing = jest.fn();
  await render(
    <ThemeProvider>
      <EventTicket event={event} going={false} now={now} onPress={jest.fn()} onToggleGoing={onToggleGoing} />
    </ThemeProvider>,
  );

  expect(screen.getByText('через 3 дня')).toBeTruthy();
  expect(screen.getByText('17')).toBeTruthy();
  await fireEvent.press(screen.getByText('Пойду'));
  expect(onToggleGoing).toHaveBeenCalledTimes(1);
});

test('при going кнопка показывает «Иду ✓»', async () => {
  await render(
    <ThemeProvider>
      <EventTicket event={event} going now={now} onPress={jest.fn()} onToggleGoing={jest.fn()} />
    </ThemeProvider>,
  );

  expect(screen.getByText('Иду ✓')).toBeTruthy();
});
