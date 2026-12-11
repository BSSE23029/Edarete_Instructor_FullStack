// The component sandbox, inside the app frame: a second React root over the app, with the same
// providers (store, safe area, theme), that draws one component from src/components with the props the
// guide page sends. Same React, same modules: props taken from the running screen work here as they are.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ScrollView, Text, View } from '../../../src/native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from '../../../src/native/safe-area';
import { ThemeProvider, useTheme } from '../../../src/theme';
import { store } from '../../../src/store';
import * as Charts from '../../../src/components/Charts';
import * as Controls from '../../../src/components/Controls';
import * as CourseCard from '../../../src/components/CourseCard';
import * as Grids from '../../../src/components/Grids';
import * as List from '../../../src/components/List';
import * as Screen from '../../../src/components/Screen';
import * as Stats from '../../../src/components/Stats';
import * as Tags from '../../../src/components/Tags';
// parts a folder's index.js keeps to itself (Meter's bars, CloCard's rows and key, Item's switch)
import { KpiBar } from '../../../src/components/Stats/KpiBar';
import { Legend } from '../../../src/components/Stats/Legend';
import { ProgressBar } from '../../../src/components/Stats/ProgressBar';
import { WeightBar } from '../../../src/components/Stats/WeightBar';
import { Toggle } from '../../../src/components/List/Toggle';
import Icon, { ICON_NAMES } from '../../../src/components/Icon';
import AppText, { TextInput } from '../../../src/components/Text';
// Logic mode: the modules whose functions the guide can call (their exports are the traced versions)
import * as assessmentBody from '../../../src/logic/assessment/body';
import * as assessmentDefaults from '../../../src/logic/assessment/defaults';
import * as assessmentDraft from '../../../src/logic/assessment/draft';
import * as assessmentQuestionWire from '../../../src/logic/assessment/questionWire';
import * as assessmentQuestions from '../../../src/logic/assessment/questions';
import * as assessmentValidate from '../../../src/logic/assessment/validate';
import * as courseCountdown from '../../../src/logic/course/countdown';
import * as courseHome from '../../../src/logic/course/home';
import * as coursePeople from '../../../src/logic/course/people';
import * as courseStatus from '../../../src/logic/course/status';
import * as formsComponent from '../../../src/logic/forms/component';
import * as formsKinds from '../../../src/logic/forms/kinds';
import * as formsLogin from '../../../src/logic/forms/login';
import * as markingClo from '../../../src/logic/marking/clo';
import * as markingEntry from '../../../src/logic/marking/entry';
import * as scheduleCalendar from '../../../src/logic/schedule/calendar';
import * as scheduleLectures from '../../../src/logic/schedule/lectures';
import * as sharedDates from '../../../src/logic/shared/dates';
import * as sharedLabels from '../../../src/logic/shared/labels';
import * as sharedNumbers from '../../../src/logic/shared/numbers';
import * as sharedPortalTime from '../../../src/logic/shared/portalTime';
import * as sharedText from '../../../src/logic/shared/text';
import * as statsSummary from '../../../src/logic/stats/summary';
import * as statsWeightage from '../../../src/logic/stats/weightage';
import * as storeModule from '../../../src/store';
import * as client from '../../../src/api/client';
import * as theme from '../../../src/theme';
import * as nativeStyle from '../../../src/native/style';

window.__GUIDE_MODULES__ = {
  'src/logic/assessment/body.js': assessmentBody,
  'src/logic/assessment/defaults.js': assessmentDefaults,
  'src/logic/assessment/draft.js': assessmentDraft,
  'src/logic/assessment/questionWire.js': assessmentQuestionWire,
  'src/logic/assessment/questions.js': assessmentQuestions,
  'src/logic/assessment/validate.js': assessmentValidate,
  'src/logic/course/countdown.js': courseCountdown,
  'src/logic/course/home.js': courseHome,
  'src/logic/course/people.js': coursePeople,
  'src/logic/course/status.js': courseStatus,
  'src/logic/forms/component.js': formsComponent,
  'src/logic/forms/kinds.js': formsKinds,
  'src/logic/forms/login.js': formsLogin,
  'src/logic/marking/clo.js': markingClo,
  'src/logic/marking/entry.js': markingEntry,
  'src/logic/schedule/calendar.js': scheduleCalendar,
  'src/logic/schedule/lectures.js': scheduleLectures,
  'src/logic/shared/dates.js': sharedDates,
  'src/logic/shared/labels.js': sharedLabels,
  'src/logic/shared/numbers.js': sharedNumbers,
  'src/logic/shared/portalTime.js': sharedPortalTime,
  'src/logic/shared/text.js': sharedText,
  'src/logic/stats/summary.js': statsSummary,
  'src/logic/stats/weightage.js': statsWeightage,
  'src/store/index.js': storeModule,
  'src/api/client.js': client,
  'src/theme/index.js': theme,
  'src/native/style.js': nativeStyle,
};

// a folder of components (one per file, re-exported by its index.js): each one lives in <folder>/<Name>.js;
// a single file holds all of its own
const MODULES = {
  'src/components/Charts/': Charts,
  'src/components/Controls/': Controls,
  'src/components/CourseCard.js': CourseCard,
  'src/components/Grids.js': Grids,
  'src/components/List/': List,
  'src/components/Screen/': Screen,
  'src/components/Stats/': Stats,
  'src/components/Tags/': Tags,
};
// name -> { comp, file }: every exported component (a capitalised function or forwardRef / memo)
const REGISTRY = {};
for (const [file, mod] of Object.entries(MODULES))
  for (const [name, v] of Object.entries(mod))
    if (/^[A-Z]/.test(name) && (typeof v === 'function' || (v && v.$$typeof)))
      REGISTRY[name] = { comp: v, file: file.endsWith('/') ? `${file}${name}.js` : file };
REGISTRY.KpiBar = { comp: KpiBar, file: 'src/components/Stats/KpiBar.js' };
REGISTRY.Legend = { comp: Legend, file: 'src/components/Stats/Legend.js' };
REGISTRY.ProgressBar = { comp: ProgressBar, file: 'src/components/Stats/ProgressBar.js' };
REGISTRY.WeightBar = { comp: WeightBar, file: 'src/components/Stats/WeightBar.js' };
REGISTRY.Toggle = { comp: Toggle, file: 'src/components/List/Toggle.js' };
REGISTRY.Icon = { comp: Icon, file: 'src/components/Icon.js' };
REGISTRY.Text = { comp: AppText, file: 'src/components/Text/Text.js' };
REGISTRY.TextInput = { comp: TextInput, file: 'src/components/Text/TextInput.js' };
delete REGISTRY.default;

// one preview that fails (a component that needs a screen around it) shows its error, not a blank frame
class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error)
      return <Text style={{ color: '#C0392B', fontSize: 13 }}>{`Could not draw it: ${this.state.error.message}`}</Text>;
    return this.props.children;
  }
}

let setter = null;
let current = null;
function Sandbox() {
  const [state, setState] = useState(current);
  const { colors } = useTheme();
  useEffect(() => { setter = setState; return () => { setter = null; }; }, []);
  window.__PG_COLORS__ = colors; // the guide offers the theme's colours as choices
  if (!state) return null;
  const entry = REGISTRY[state.name];
  const C = entry && entry.comp;
  const one = (props, key) => (
    <Boundary key={`${state.name}-${key}-${state.rev || 0}`}>
      {C ? <C {...props} /> : <Text>{`No component ${state.name}`}</Text>}
    </Boundary>
  );
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: state.bg === 'card' ? colors.card : colors.page }}
      contentContainerStyle={{ padding: 16, paddingTop: 54, gap: 18, alignItems: state.align || 'stretch' }}
    >
      {state.variants
        ? state.variants.map((v, i) => (
            <View key={i} style={{ gap: 6, alignSelf: 'stretch', alignItems: state.align || 'stretch' }}>
              <Text style={{ fontSize: 11, color: colors.inkMute, fontFamily: 'ui-monospace, Menlo, monospace' }}>{v.label}</Text>
              {/* the drawn copy alone (without its label), so the guide can tell whether copies differ */}
              <View testID={`pg-variant-${i}`} style={{ alignSelf: 'stretch', alignItems: state.align || 'stretch' }}>{one(v.props, i)}</View>
            </View>
          ))
        : one(state.props, 'one')}
    </ScrollView>
  );
}

let host = null;
window.__PG__ = {
  open() {
    if (!host) {
      host = document.createElement('div');
      host.id = 'pg';
      host.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column';
      document.body.appendChild(host);
      createRoot(host).render(
        <Provider store={store}>
          <SafeAreaProvider>
            <ThemeProvider>
              <Sandbox />
            </ThemeProvider>
          </SafeAreaProvider>
        </Provider>,
      );
    }
    host.style.display = 'flex';
  },
  close() { if (host) host.style.display = 'none'; },
  // state: { name, props, variants?: [{ label, props }], bg: 'page' | 'card', align, rev }
  render(state) { current = state; if (setter) setter(state); },
  // a React element made here (the guide's slot choices: an IconTile, a Chip, ...)
  el(name, props) { const e = REGISTRY[name]; return e ? React.createElement(e.comp, props) : null; },
  names() { return Object.entries(REGISTRY).map(([name, e]) => ({ name, file: e.file })); },
  icons: ICON_NAMES,
  colors() { return window.__PG_COLORS__ || {}; },
};
