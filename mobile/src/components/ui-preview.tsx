import { CHANNEL_LOOKS } from "@znamo/brand/channel-look";
import ImageUp from "lucide-react-native/icons/image-up";
import BookOpen from "lucide-react-native/icons/book-open";
import Check from "lucide-react-native/icons/check";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Library from "lucide-react-native/icons/library";
import QrCode from "lucide-react-native/icons/qr-code";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { View } from "react-native";

import { ActionCard, ActionCardContent, ActionCardDescription, ActionCardIcon, ActionCardTitle } from "@/components/ui/action-card";
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFigure, AvatarInitials } from "@/components/ui/avatar";
import { AvatarTile, AvatarTileDescription, AvatarTileGrid, AvatarTileTitle } from "@/components/ui/avatar-tile";
import { AvatarButton, AvatarButtonRow } from "@/components/ui/avatar-button";
import { Badge } from "@/components/ui/badge";
import { Banner, BannerAvatar, BannerRow, BannerShapes } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChoiceCard } from "@/components/ui/choice-card";
import { ColumnBox, ColumnCell, ColumnRule } from "@/components/ui/column-sum";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateMedia, EmptyStateTitle } from "@/components/ui/empty-state";
import { Cover } from "@/components/ui/cover";
import { FavoriteMark, FavoriteToggle } from "@/components/ui/favorite";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { Input, SearchInput } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Logo, Wordmark } from "@/components/ui/logo";
import { Menu, MenuContent, MenuHeader, MenuItem, MenuItemContent, MenuItemDescription, MenuItemTitle, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Progress } from "@/components/ui/progress";
import { RadioRow, RadioSwatch } from "@/components/ui/radio-swatch";
import { SplitScreenContent, SplitScreenHeader, SplitScreenMedia } from "@/components/ui/split-screen";
import { Text } from "@/components/ui/text";
import { MarkableWord, PassageText, PassageUnit, WordPassage, WordTypeChip } from "@/components/ui/word-marks";
import { AVATAR_COLORS, PERSONAS } from "@/lib/personas";
import { space } from "@/theme/theme";

// Every primitive in src/components/ui with its variants, to check them on a
// phone (the ui kit board of the mobile mockup). A development screen: its
// words aren't translated and it isn't part of the app's navigation.
export function UiPreview() {
  const [picked, setPicked] = useState<string | null>("a");
  const [color, setColor] = useState(AVATAR_COLORS[0].hex);
  return (
    <View style={{ gap: space[6] }}>
      <View style={{ gap: space[2] }}>
        <Text variant="eyebrow">Logo · Wordmark</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <Logo />
          <Wordmark />
        </View>
      </View>

      <View style={{ gap: space[2] }}>
        <Text variant="eyebrow">Text</Text>
        <Text variant="title">Title 28</Text>
        <Text variant="heading">Heading 18</Text>
        <Text variant="lesson">Lesson text 17, with room between the lines for reading.</Text>
        <Text>Body 15</Text>
        <Text variant="caption">Caption 13</Text>
        <Text variant="heading">Žuti đak šeta, ćuti · Жути ђак шета, ћути</Text>
        <Text>Žuti đak šeta, ćuti · Жути ђак шета, ћути</Text>
      </View>

      <View style={{ gap: space[3] }}>
        <Text variant="eyebrow">Button</Text>
        <Button size="lg">default · lg</Button>
        <Button variant="secondary">secondary</Button>
        <Button variant="ghost">ghost</Button>
        <Button variant="destructive">destructive</Button>
        <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
          <Button size="sm">sm</Button>
          <Button size="sm" variant="secondary">
            Get
          </Button>
          <Button size="sm" disabled>
            disabled
          </Button>
        </View>
        <View style={{ flexDirection: "row", gap: space[2], alignItems: "center" }}>
          <Button shape="circle">
            <Icon as={QrCode} />
            <Text>Import</Text>
          </Button>
          <Button accessibilityLabel="Close" shape="circle" size="icon" variant="ghost">
            <Icon as={X} />
          </Button>
        </View>
      </View>

      <View style={{ gap: space[3] }}>
        <Text variant="eyebrow">Badge · Progress · Alert</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          <Badge>default</Badge>
          <Badge variant="secondary">secondary</Badge>
          <Badge variant="outline">outline</Badge>
          <Badge variant="warning">Update</Badge>
          <Badge variant="success">Finished</Badge>
          <Badge variant="info">info</Badge>
          <Badge variant="destructive">destructive</Badge>
        </View>
        <Progress value={46} accessibilityLabel="Course progress" />
        <Progress value={42} size="sm" tone="warning" />
        <Alert variant="warning">
          <AlertContent>A newer version is available.</AlertContent>
          <Button size="sm">Update</Button>
        </Alert>
        <Alert variant="success">
          <Icon as={Check} />
          <AlertContent>
            <AlertTitle>Imported</AlertTitle>
            <AlertDescription>The course is on this phone.</AlertDescription>
          </AlertContent>
        </Alert>
        <Alert variant="info">Words alone are enough.</Alert>
        <Alert variant="destructive">Something went wrong.</Alert>
      </View>

      <View style={{ gap: space[3] }}>
        <Text variant="eyebrow">Card · Item · Input</Text>
        <Card>
          <Text variant="eyebrow">Continue</Text>
          <CardHeader>
            <CardTitle>Intro to Chemistry</CardTitle>
            <CardDescription>Lesson 2.2, Ionic bonds</CardDescription>
          </CardHeader>
          <Progress value={46} />
          <CardFooter>
            <Button style={{ flex: 1 }}>Resume lesson</Button>
          </CardFooter>
        </Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <Cover kind="course" />
          <Cover kind="program" />
          <FavoriteMark label="Favorite" />
          <FavoriteToggle favorite label="Remove from favorites" onPress={() => {}} />
          <FavoriteToggle favorite={false} label="Add to favorites" onPress={() => {}} />
        </View>
        <SearchInput accessibilityLabel="Search" placeholder="Search" />
        <FilterChips>
          <FilterChip onPress={() => {}} selected>
            All
          </FilterChip>
          <FilterChip onPress={() => {}} selected={false}>
            Courses
          </FilterChip>
        </FilterChips>
        <ItemGroup>
          <Item onPress={() => {}}>
            <ItemMedia>
              <Icon as={BookOpen} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>World Geography</ItemTitle>
              <ItemDescription>Marko · 80%</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge variant="warning">Update</Badge>
            </ItemActions>
          </Item>
          <Item onPress={() => {}} selected>
            <ItemMedia>
              <Icon as={BookOpen} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>2.2 Ionic bonds</ItemTitle>
            </ItemContent>
            <ItemActions>
              <Icon as={ChevronRight} tone="muted" />
            </ItemActions>
          </Item>
        </ItemGroup>
        <Input placeholder="Course code" autoCapitalize="none" autoCorrect={false} />
      </View>

      <View style={{ gap: space[3] }}>
        <Text variant="eyebrow">Avatar · AvatarTile · Menu · RadioSwatch · ActionCard</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <Avatar color={color} size="2xl">
            <AvatarFigure source={PERSONAS[1].image} />
          </Avatar>
          <Avatar color={color} size="lg">
            <AvatarInitials color="#2f4438">AP</AvatarInitials>
          </Avatar>
          <Menu>
            <MenuTrigger accessibilityLabel="Menu">
              <Avatar color={color}>
                <AvatarInitials color="#2f4438">AP</AvatarInitials>
              </Avatar>
            </MenuTrigger>
            <MenuContent closeLabel="Close">
              <MenuHeader>
                <MenuItemContent>
                  <MenuItemTitle>Ana</MenuItemTitle>
                  <MenuItemDescription>Teacher</MenuItemDescription>
                </MenuItemContent>
              </MenuHeader>
              <MenuSeparator />
              <MenuItem onPress={() => {}}>
                <Icon as={BookOpen} />
                <MenuItemContent>
                  <MenuItemTitle>Item</MenuItemTitle>
                </MenuItemContent>
              </MenuItem>
            </MenuContent>
          </Menu>
          <Avatar size="lg" variant="empty">
            <Icon as={ImageUp} tone="muted" />
          </Avatar>
        </View>
        <AvatarTileGrid>
          <AvatarTile onPress={() => {}}>
            <Avatar color={color} size="xl">
              <AvatarFigure source={PERSONAS[1].image} />
            </Avatar>
            <AvatarTileTitle>Ana</AvatarTileTitle>
            <AvatarTileDescription>Teacher</AvatarTileDescription>
          </AvatarTile>
        </AvatarTileGrid>
        <RadioRow accessibilityLabel="Colour">
          {AVATAR_COLORS.map(({ hex }) => (
            <RadioSwatch accessibilityLabel={hex} checked={hex === color} color={hex} key={hex} onPress={() => setColor(hex)} />
          ))}
        </RadioRow>
        <ActionCard onPress={() => {}}>
          <ActionCardIcon color="apricot">
            <Icon as={BookOpen} size="lg" />
          </ActionCardIcon>
          <ActionCardContent>
            <ActionCardTitle>Student</ActionCardTitle>
            <ActionCardDescription>Take courses shared with you.</ActionCardDescription>
          </ActionCardContent>
          <Icon as={ChevronRight} tone="muted" />
        </ActionCard>
      </View>

      <View style={{ gap: space[3] }}>
        <Text variant="eyebrow">SplitScreen’s parts</Text>
        <View>
          <SplitScreenMedia>
            <Logo variant="shapes" />
          </SplitScreenMedia>
          <SplitScreenContent>
            <SplitScreenHeader>
              <Text variant="caption">Step 1 of 3</Text>
            </SplitScreenHeader>
          </SplitScreenContent>
        </View>
      </View>

      <View>
        <Text variant="eyebrow">EmptyState</Text>
        <EmptyState>
          <EmptyStateMedia>
            <Icon as={Library} size="lg" />
          </EmptyStateMedia>
          <EmptyStateTitle>No programs yet</EmptyStateTitle>
          <EmptyStateDescription>Programs you import show here.</EmptyStateDescription>
          <EmptyStateActions>
            <Button>Import</Button>
          </EmptyStateActions>
        </EmptyState>
      </View>

      <View style={{ gap: space[2.5] }}>
        <Text variant="eyebrow">ChoiceCard</Text>
        <ChoiceCard marker="A" label="Sodium and chlorine" picked={picked === "a"} onPress={() => setPicked("a")} />
        <ChoiceCard marker="B" label="Two oxygen atoms" picked={picked === "b"} onPress={() => setPicked("b")} />
        <ChoiceCard marker="C" label="Checked: the right answer" correct />
        <ChoiceCard marker="D" label="Checked: a wrong pick" wrong />
      </View>

      <View style={{ gap: space[1.5] }}>
        <Text variant="eyebrow">AvatarButton</Text>
        <AvatarButtonRow>
          {["Ana", "Hill School"].map((name, index) => (
            <AvatarButton accessibilityLabel={name} isNew={index === 0} key={name} name={name} onPress={() => {}}>
              <Avatar color={AVATAR_COLORS[index].hex} size="lg">
                <AvatarInitials color="#2f4438">{name[0]}</AvatarInitials>
              </Avatar>
            </AvatarButton>
          ))}
        </AvatarButtonRow>
      </View>

      <View style={{ gap: space[4] }}>
        <Text variant="eyebrow">Banner</Text>
        {CHANNEL_LOOKS.map((look) => (
          <Banner key={look.shape}>
            <BannerShapes look={look} />
          </Banner>
        ))}
        <BannerRow>
          <BannerAvatar>
            <Avatar color={AVATAR_COLORS[0].hex} size="lg">
              <AvatarInitials color="#2f4438">H</AvatarInitials>
            </Avatar>
          </BannerAvatar>
          <Badge variant="notice">New</Badge>
        </BannerRow>
      </View>

      <View style={{ gap: space[1], alignItems: "flex-start" }}>
        <Text variant="eyebrow">WordTypeChip · WordPassage · MarkableWord</Text>
        <View style={{ flexDirection: "row", gap: space[2] }}>
          <WordTypeChip color="#fecaca" icon="—" label="Subject" />
          <WordTypeChip color="sky" icon="=" label="Predicate" />
        </View>
        <WordPassage>
          <MarkableWord accessibilityLabel="The sun: subject" color="#fecaca">
            Sun
          </MarkableWord>
          <PassageUnit>
            <MarkableWord accessibilityLabel="shines: predicate" color="sky">
              shines
            </MarkableWord>
            <PassageText>.</PassageText>
          </PassageUnit>
          <MarkableWord accessibilityLabel="Birds: not marked">Birds</MarkableWord>
          <MarkableWord accessibilityLabel="sing: wrong" color="sky" wrong>
            sing
          </MarkableWord>
        </WordPassage>
      </View>

      <View style={{ gap: space[1], alignItems: "flex-start" }}>
        <Text variant="eyebrow">ColumnCell · ColumnBox · ColumnRule</Text>
        <View style={{ flexDirection: "row" }}>
          <ColumnCell width={44} />
          <ColumnBox size="carry" value="1" width={44} />
          <ColumnCell width={44} />
        </View>
        <View style={{ flexDirection: "row" }}>
          <ColumnCell width={44} />
          <ColumnCell width={44}>4</ColumnCell>
          <ColumnCell width={44}>7</ColumnCell>
        </View>
        <View style={{ flexDirection: "row" }}>
          <ColumnCell width={44}>+</ColumnCell>
          <ColumnCell width={44}>2</ColumnCell>
          <ColumnCell width={44}>8</ColumnCell>
        </View>
        <View style={{ width: 132 }}>
          <ColumnRule />
        </View>
        <View style={{ flexDirection: "row" }}>
          <ColumnCell width={44} />
          <ColumnBox correct value="7" width={44} />
          <ColumnBox wrong value="3" width={44} />
        </View>
      </View>
    </View>
  );
}
