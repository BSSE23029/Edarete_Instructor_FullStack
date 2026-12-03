import React from 'react';
import { StyleSheet, View } from '../../native';
import Text from '../Text';
import Icon from '../Icon';
import { useTheme } from '../../theme';
import { Button } from '../Controls';
import { Skeleton } from './Skeleton';
import shared from './styles';

// StateView: the three "no data yet" states, so every screen shows them the same way.
//   loading -> a pulsing Skeleton
//   error   -> "Couldn't load", the message and a "Try again" button
//   empty   -> an icon and a short message
// Props:
//   loading     true = show the Skeleton (checked first)
//   error       an error or message to show
//   empty       true = show the empty state; if nothing is true, nothing is drawn
//   emptyText   the empty message (default 'Nothing here yet.')
//   emptyTitle  a bold line above the empty message
//   emptyIcon   the empty state's icon (default 'file-tray-outline')
//   card        true = draw the empty state on a rounded card
//   onRetry     if given, show a "Try again" button that calls it
export function StateView({
  loading,
  error,
  empty,
  emptyText = 'Nothing here yet.',
  emptyTitle,
  emptyIcon = 'file-tray-outline',
  card,
  onRetry,
}) {
  const { colors } = useTheme();

  if (loading) {
    return <Skeleton />;
  }

  if (error) {
    return (
      <View style={styles.state} testID="state-error">
        <Icon name="cloud-offline-outline" size={26} color={colors.error} />
        <Text style={[styles.stateTitle, { color: colors.error }]}>
          Couldn't load
        </Text>
        <Text style={[shared.stateText, { color: colors.inkMute }]}>
          {String(error)}
        </Text>
        {onRetry ? (
          <Button
            title="Try again"
            onPress={onRetry}
            variant="outline"
            testID="retry"
          />
        ) : null}
      </View>
    );
  }

  if (!empty) {
    return null;
  }

  // With `card`, the empty state sits on a rounded box in the card colour.
  let cardStyle = null;
  if (card) {
    cardStyle = [styles.stateCard, { backgroundColor: colors.card }];
  }

  return (
    <View style={[styles.state, cardStyle]} testID="state-empty">
      <Icon name={emptyIcon} size={26} color={colors.faint} />
      {emptyTitle ? (
        <Text style={[styles.stateTitle, { color: colors.ink }]}>
          {emptyTitle}
        </Text>
      ) : null}
      <Text style={[shared.stateText, { color: colors.inkMute }]}>
        {emptyText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  state: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  stateCard: { borderRadius: 14 },
  stateTitle: { fontSize: 15, fontWeight: '600' },
});
